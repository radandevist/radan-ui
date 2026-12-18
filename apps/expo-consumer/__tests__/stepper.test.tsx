import { readFileSync } from 'node:fs';

import { Stepper } from '@radandevist/radan-ui/stepper';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { useState } from 'react';
import { AccessibilityInfo, Dimensions, Platform, View } from 'react-native';
import { compile } from 'react-native-css/compiler';
import { StyleCollection } from 'react-native-css/native-internal';
// For its beforeEach: clears the style registry between tests.
import 'react-native-css/jest';

const css = readFileSync('node_modules/.cache/tailwind-out.css', 'utf8');
beforeEach(() => {
	// The device path: Metro hands the sheet over as JSON (an `undefined` becomes `null`), as metro-alpha-colors.test.tsx.
	StyleCollection.inject(
		JSON.parse(JSON.stringify(compile(css, { inlineVariables: false, inlineRem: 16 }).stylesheet())),
	);
});

type Host = { props: Record<string, unknown>; children: (Host | string)[] };
const flat = (style: unknown) => Object.assign({}, ...[style].flat(Infinity).filter(Boolean));
const styleOf = (node: unknown) => flat((node as Host).props.style);
const kids = (node: unknown) => (node as Host).children.filter((child): child is Host => typeof child !== 'string');
const resolved = async (className: string) => {
	await render(<View testID="ref" className={className} />);
	return styleOf(screen.getByTestId('ref'));
};

// French figures: "1,5" both ways (the shared parse already reads a comma).
const fr = (n: number) => (Number.isNaN(n) ? '' : String(n).replace('.', ','));

type Props = Partial<Parameters<typeof Stepper>[0]> & { invalid?: boolean; framed?: boolean; unit?: string };
const Qty = ({ invalid, framed, unit, value: start = 2, onValueChange, ...props }: Props) => {
	const [value, setValue] = useState(start);
	const parts = (
		<>
			<Stepper.Decrement accessibilityLabel="Moins" />
			<Stepper.Value accessibilityLabel="Quantité" invalid={invalid} testID="value" />
			<Stepper.Increment accessibilityLabel="Plus" />
			{unit && <Stepper.Unit>{unit}</Stepper.Unit>}
		</>
	);
	return (
		<Stepper
			accessibilityLabel="Quantité"
			value={value}
			onValueChange={(n) => {
				setValue(n);
				onValueChange?.(n);
			}}
			{...props}
		>
			{framed ? <Stepper.Frame>{parts}</Stepper.Frame> : parts}
		</Stepper>
	);
};

const value = () => screen.getByTestId('value');
const minus = () => screen.getByRole('button', { name: 'Moins' });
const plus = () => screen.getByRole('button', { name: 'Plus' });

test('a group named like the web one; − and + are 40 px buttons with a 44 px touch target', async () => {
	await render(<Qty />);
	const group = value().parent!.parent as unknown as Host; // the value's box, then the group
	expect(group.props.role).toBe('group');
	expect(group.props.accessibilityLabel).toBe('Quantité');
	expect(styleOf(group)).toMatchObject({ flexDirection: 'row', gap: 4 });
	for (const button of [minus(), plus()]) {
		expect(styleOf(button)).toMatchObject({ width: 40, height: 40 });
		expect(button.props.hitSlop).toEqual({ top: 2, bottom: 2, left: 2, right: 2 });
	}
	expect(styleOf(value())).toMatchObject({ height: 40, fontVariant: ['tabular-nums'] });
	expect(styleOf(value().parent)).toMatchObject({ width: 56 }); // the value's box
	// react-native-css gives `text-center` to TextInput as its `textAlign` prop.
	expect(value().props.textAlign).toBe('center');
});

test('iOS: the value is an adjustable with min / max / now, VoiceOver steps it (increment / decrement) and reads it itself', async () => {
	const onValueChange = jest.fn();
	await render(<Qty min={1} max={5} onValueChange={onValueChange} />);
	expect(value().props.accessibilityRole).toBe('adjustable');
	expect(value().props.accessibilityLabel).toBe('Quantité');
	expect(value().props.accessibilityValue).toEqual({ min: 1, max: 5, now: 2, text: '2' });
	expect(value().props.accessibilityActions).toEqual([{ name: 'increment' }, { name: 'decrement' }]);
	await fireEvent(value(), 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });
	expect(onValueChange).toHaveBeenLastCalledWith(3);
	await fireEvent(value(), 'accessibilityAction', { nativeEvent: { actionName: 'decrement' } });
	await fireEvent(value(), 'accessibilityAction', { nativeEvent: { actionName: 'decrement' } });
	expect(onValueChange).toHaveBeenLastCalledWith(1);
	expect(value().props.accessibilityValue).toMatchObject({ now: 1 });
});

test('− / + step within min..max; the button at its bound is disabled', async () => {
	const onValueChange = jest.fn();
	await render(<Qty min={1} max={3} value={2} onValueChange={onValueChange} />);
	await fireEvent.press(plus());
	expect(onValueChange).toHaveBeenLastCalledWith(3);
	expect(plus().props.accessibilityState).toMatchObject({ disabled: true });
	expect(styleOf(plus()).opacity).toBe(0.5);
	await fireEvent.press(minus());
	await fireEvent.press(minus());
	expect(onValueChange).toHaveBeenLastCalledWith(1);
	expect(minus().props.accessibilityState).toMatchObject({ disabled: true });
	expect(plus().props.accessibilityState).toMatchObject({ disabled: false });
});

test('French decimal comma: shown "1,5", typed "2,25" passes 2.25, the step lands on the grid', async () => {
	const onValueChange = jest.fn();
	await render(<Qty value={1.5} step={0.5} format={fr} onValueChange={onValueChange} unit="kg" />);
	expect(value().props.value).toBe('1,5');
	expect(value().props.accessibilityValue).toMatchObject({ text: '1,5 kg', now: undefined });
	expect(value().props.inputMode).toBe('decimal');
	await fireEvent.press(plus());
	expect(onValueChange).toHaveBeenLastCalledWith(2);
	await fireEvent(value(), 'focus');
	await fireEvent.changeText(value(), '2,25');
	expect(onValueChange).toHaveBeenLastCalledWith(2.25);
	expect(value().props.value).toBe('2,25'); // as typed while focused
	await fireEvent(value(), 'blur');
	expect(onValueChange).toHaveBeenLastCalledWith(2.5); // snapped once typing is over
	expect(value().props.value).toBe('2,5');
});

test('an integer step opens the numeric keyboard; no step follows the value decimals (0.01 here) and does not snap', async () => {
	await render(<Qty step={1} />);
	expect(value().props.inputMode).toBe('numeric');
	const onValueChange = jest.fn();
	await render(<Qty value={2.95} onValueChange={onValueChange} />);
	expect(value().props.inputMode).toBe('decimal');
	await fireEvent.press(plus());
	expect(onValueChange).toHaveBeenLastCalledWith(2.96);
});

test('typed above max: passed as typed, clamped on blur', async () => {
	const onValueChange = jest.fn();
	await render(<Qty max={10} onValueChange={onValueChange} />);
	await fireEvent(value(), 'focus');
	await fireEvent.changeText(value(), '500');
	expect(onValueChange).toHaveBeenLastCalledWith(500);
	await fireEvent(value(), 'blur');
	expect(onValueChange).toHaveBeenLastCalledWith(10);
	expect(value().props.value).toBe('10');
});

test('emptied: counts as min (or onEmpty); not a number: onInvalid, the value is left as it was', async () => {
	const onValueChange = jest.fn();
	const onInvalid = jest.fn();
	await render(<Qty min={1} onValueChange={onValueChange} onInvalid={onInvalid} />);
	await fireEvent.changeText(value(), '');
	expect(onValueChange).toHaveBeenLastCalledWith(1);
	onValueChange.mockClear();
	await fireEvent.changeText(value(), 'abc');
	expect(onInvalid).toHaveBeenCalledTimes(1);
	expect(onValueChange).not.toHaveBeenCalled();
	const onEmpty = jest.fn();
	await render(<Qty onEmpty={onEmpty} />);
	await fireEvent.changeText(value(), ' ');
	expect(onEmpty).toHaveBeenCalledTimes(1);
});

test('invalid: the typed text stays after blur, no clamp; lifting it shows the value again', async () => {
	const onValueChange = jest.fn();
	const Form = ({ invalid }: { invalid: boolean }) => <Qty max={10} invalid={invalid} onValueChange={onValueChange} />;
	await render(<Form invalid />);
	await fireEvent(value(), 'focus');
	await fireEvent.changeText(value(), '500');
	await fireEvent(value(), 'blur');
	expect(value().props.value).toBe('500');
	expect(onValueChange).toHaveBeenLastCalledWith(500); // not clamped to 10
	await screen.rerender(<Form invalid={false} />);
	expect(value().props.value).toBe('500'); // the held value shows through (as a number)
});

test('disabled: no typing, the buttons off, dimmed', async () => {
	await render(<Qty disabled />);
	expect(value().props.editable).toBe(false);
	expect(value().props.accessibilityState).toMatchObject({ disabled: true });
	expect(styleOf(value().parent).opacity).toBe(0.5); // the value's box
	expect(minus().props.accessibilityState).toMatchObject({ disabled: true });
	expect(plus().props.accessibilityState).toMatchObject({ disabled: true });
});

test('Stepper.Frame: the Input frame, 44 px on a phone; 28 px buttons reaching 44 px; the unit spoken with the value', async () => {
	const field = await resolved('bg-field border-input');
	await render(<Qty framed unit="Ar" value={3} />);
	const frame = value().parent;
	expect(styleOf(frame)).toMatchObject({
		height: 44,
		flexDirection: 'row',
		backgroundColor: field.backgroundColor,
		borderWidth: 1,
	});
	expect(styleOf(minus())).toMatchObject({ width: 28, height: 28, borderRadius: 6 });
	expect(minus().props.hitSlop).toEqual({ top: 8, bottom: 8, left: 2, right: 2 });
	expect(value().props.accessibilityValue).toMatchObject({ text: '3 Ar' });
	const unit = screen.getByText('Ar', { includeHiddenElements: true });
	expect(unit.props.accessibilityElementsHidden).toBe(true); // iOS: read once, inside the value
	expect(styleOf(unit)).toMatchObject({ fontSize: 12 });
	expect(styleOf(value())).toMatchObject({ flexGrow: 1, fontSize: 16 });
});

// Android fills every TextInput edge not set as padding / Left / Right / Top / Bottom… with the EditText theme padding
// (AndroidTextInputComponentDescriptor.h): the value sat high and cut. Both values set the four edges to 0 and centre.
test('Android: both values set every padding edge Android counts, no font padding, the text centred', async () => {
	for (const framed of [false, true]) {
		await render(<Qty framed={framed} />);
		expect(styleOf(value())).toMatchObject({
			paddingTop: 0,
			paddingRight: 0,
			paddingBottom: 0,
			paddingLeft: 0,
			includeFontPadding: false,
			textAlignVertical: 'center',
			fontVariant: ['tabular-nums'],
		});
	}
});

test('Stepper.Frame rings: focus (ring colour), invalid (destructive), from the value', async () => {
	const ring = await resolved('border-ring');
	const bad = await resolved('border-field-invalid');
	await render(<Qty framed />);
	const frame = () => styleOf(value().parent);
	expect(frame().borderColor).not.toBe(ring.borderColor);
	await fireEvent(value(), 'focus');
	expect(frame().borderColor).toBe(ring.borderColor);
	expect(JSON.stringify(frame().boxShadow)).toContain('rgba(24, 24, 27, 0.3)'); // ring/30, a real colour
	await fireEvent(value(), 'blur');
	await render(<Qty framed invalid />);
	expect(frame().borderColor).toBe(bad.borderColor);
});

test('the glyphs: a 16 px slot, − one stroke, + two', async () => {
	await render(<Qty />);
	const [minusGlyph] = kids(minus());
	const [plusGlyph] = kids(plus());
	expect(styleOf(minusGlyph)).toMatchObject({ width: 16, height: 16 });
	expect(kids(minusGlyph)).toHaveLength(1);
	expect(kids(plusGlyph)).toHaveLength(2);
	expect(styleOf(kids(minusGlyph)[0])).toMatchObject({ height: 1.5, width: 9.5, position: 'absolute' });
});

test('skeletons: the real sizes (40 px squares, 56 × 40 value, 44 px frame) and gap, hidden bones', async () => {
	await render(<Qty />);
	const real = styleOf(value().parent!.parent);
	await render(
		<View testID="sk">
			<Stepper.Skeleton />
		</View>,
	);
	const root = kids(screen.getByTestId('sk'))[0];
	expect(styleOf(root)).toMatchObject({ flexDirection: 'row', gap: real.gap });
	const [a, v, b] = kids(root);
	expect(styleOf(a)).toMatchObject({ width: 40, height: 40 });
	expect(styleOf(v)).toMatchObject({ width: 56, height: 40 });
	expect(styleOf(b)).toMatchObject({ width: 40, height: 40 });
	expect(a?.props.accessibilityElementsHidden).toBe(true);
	await render(<Qty framed />);
	const frameHeight = styleOf(value().parent).height;
	await render(
		<View testID="sk">
			<Stepper.Skeleton.Frame />
		</View>,
	);
	expect(styleOf(kids(kids(screen.getByTestId('sk'))[0])[0]).height).toBe(frameHeight);
});

// Jest runs as iOS by default; these switch the platform for one render.
const onAndroid = async (run: () => Promise<void>) => {
	const before = Platform.OS;
	Platform.OS = 'android';
	try {
		await run();
	} finally {
		Platform.OS = before;
	}
};

test('iOS: a step from VoiceOver is not announced again by the library (the adjustable reads its new value)', async () => {
	const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => undefined);
	await render(<Qty />);
	await fireEvent(value(), 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });
	expect(announce).not.toHaveBeenCalled();
	announce.mockRestore();
});

test('Android: an edit box (no adjustable = SeekBar, no value text TalkBack would not announce); each step is announced with its unit', async () => {
	const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => undefined);
	const onValueChange = jest.fn();
	await onAndroid(async () => {
		await render(<Qty value={1.5} step={0.5} max={2} format={fr} unit="kg" onValueChange={onValueChange} />);
		expect(value().props.accessibilityRole).toBeUndefined();
		expect(value().props.accessibilityValue).toBeUndefined();
		expect(value().props.accessibilityLabel).toBe('Quantité');
		expect(value().props.accessibilityActions).toEqual([{ name: 'increment' }, { name: 'decrement' }]);
		// The field's own text is read, then the unit, now audible.
		expect(screen.getByText('kg').props.accessibilityElementsHidden).toBe(false);
		await fireEvent(value(), 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });
		expect(onValueChange).toHaveBeenLastCalledWith(2);
		expect(announce).toHaveBeenLastCalledWith('2 kg');
		await fireEvent(value(), 'accessibilityAction', { nativeEvent: { actionName: 'decrement' } });
		expect(announce).toHaveBeenLastCalledWith('1,5 kg');
	});
	announce.mockRestore();
});

test('a tablet width keeps the frame at 44 px (no md: 36 px field under the touch target), bone included', async () => {
	const phone = Dimensions.get('window');
	Dimensions.set({ window: { ...phone, width: 1024 }, screen: { ...phone, width: 1024 } });
	try {
		await render(<Qty framed />);
		expect(styleOf(value().parent).height).toBe(44);
		await render(
			<View testID="sk">
				<Stepper.Skeleton.Frame />
			</View>,
		);
		expect(styleOf(kids(kids(screen.getByTestId('sk'))[0])[0]).height).toBe(44);
	} finally {
		Dimensions.set({ window: phone, screen: phone });
	}
});

// Issue #150: a boxShadow change rebuilds the Android TextInput's background, whose theme padding then replaces ours.
// Unframed, the value is a box (a View: 56 px, hairline, focus ring) around a TextInput that keeps no boxShadow.
test('#150: the unframed value draws its hairline and focus ring on a box; the TextInput has no boxShadow', async () => {
	await render(<Qty />);
	const box = () => styleOf(value().parent);
	expect(box()).toMatchObject({ width: 56 });
	expect(styleOf(value())).toMatchObject({ width: '100%', height: 40 });
	const idle = JSON.stringify(box().boxShadow);
	expect(idle).toContain('"spreadDistance":1');
	expect(styleOf(value()).boxShadow).toBeUndefined();
	await fireEvent(value(), 'focus');
	expect(JSON.stringify(box().boxShadow)).toContain('"spreadDistance":3');
	expect(JSON.stringify(box().boxShadow)).toContain('rgba(24, 24, 27, 0.3)'); // ring/30, a real colour
	expect(styleOf(value()).boxShadow).toBeUndefined();
	await fireEvent(value(), 'blur');
	expect(JSON.stringify(box().boxShadow)).toBe(idle);
});

// Issue #155: react-native-css passes the frame's ring variables to the buttons, which drew them once their style changed.
test('#155: the frame ring stays on the frame when a focused field is emptied and refilled, or a button pressed', async () => {
	await render(<Qty framed value={5} min={1} />);
	await fireEvent(value(), 'focus');
	const ringed = () =>
		[minus(), plus()].map((b) => JSON.stringify(styleOf(b).boxShadow).includes('"spreadDistance":3'));
	await fireEvent.changeText(value(), ''); // min: « − » turns disabled
	expect(minus().props.accessibilityState).toMatchObject({ disabled: true });
	expect(ringed()).toEqual([false, false]);
	await fireEvent.changeText(value(), '7');
	expect(ringed()).toEqual([false, false]);
	await fireEvent(plus(), 'pressIn');
	expect(ringed()).toEqual([false, false]);
	await fireEvent(plus(), 'pressOut');
	expect(ringed()).toEqual([false, false]);
});

test('#133: on an empty value (NaN) « − » is disabled and « + » starts it', async () => {
	const onValueChange = jest.fn();
	await render(<Qty value={Number.NaN} min={1} format={fr} onValueChange={onValueChange} />);
	expect(minus().props.accessibilityState).toMatchObject({ disabled: true });
	await fireEvent.press(minus());
	expect(onValueChange).not.toHaveBeenCalled();
	await fireEvent.press(plus());
	expect(onValueChange).toHaveBeenCalledWith(1);
	expect(minus().props.accessibilityState).toMatchObject({ disabled: true }); // 1 is the minimum
});

test('a tap is one step; a scroll-cancelled press none; a screen reader press (no pressIn) one; a hold repeats and accelerates', async () => {
	const onValueChange = jest.fn();
	await render(<Qty value={1} max={50} onValueChange={onValueChange} />);
	jest.useFakeTimers();
	try {
		fireEvent(plus(), 'pressIn');
		fireEvent(plus(), 'pressOut');
		fireEvent.press(plus());
		jest.advanceTimersByTime(10);
		expect(onValueChange).toHaveBeenCalledTimes(1);
		fireEvent(plus(), 'pressIn');
		jest.advanceTimersByTime(100);
		fireEvent(plus(), 'pressOut');
		jest.advanceTimersByTime(5000);
		expect(onValueChange).toHaveBeenCalledTimes(1);
		fireEvent.press(plus());
		expect(onValueChange).toHaveBeenCalledTimes(2);
		// then a hold: repeats with accelerating gaps, stops on release and at the bound; its onPress adds no step
		fireEvent(plus(), 'pressIn');
		jest.advanceTimersByTime(399);
		expect(onValueChange).toHaveBeenCalledTimes(2);
		jest.advanceTimersByTime(1);
		expect(onValueChange).toHaveBeenCalledTimes(3);
		jest.advanceTimersByTime(150);
		expect(onValueChange).toHaveBeenCalledTimes(4);
		jest.advanceTimersByTime(1000);
		const held = onValueChange.mock.calls.length;
		expect(held).toBeGreaterThan(8);
		fireEvent(plus(), 'pressOut');
		fireEvent.press(plus());
		jest.advanceTimersByTime(5000);
		expect(onValueChange).toHaveBeenCalledTimes(held);
		fireEvent(plus(), 'pressIn');
		jest.advanceTimersByTime(10_000);
		expect(onValueChange).toHaveBeenLastCalledWith(50);
		const last = onValueChange.mock.calls.length;
		jest.advanceTimersByTime(5000);
		expect(onValueChange).toHaveBeenCalledTimes(last);
	} finally {
		jest.useRealTimers();
	}
});
