import { readFileSync } from 'node:fs';

import { Slider } from '@radandevist/radan-ui/slider';
import { act, render, screen } from '@testing-library/react-native';
import { useState } from 'react';
import { AccessibilityInfo, LayoutAnimation, Platform, View } from 'react-native';
import { registerCSS } from 'react-native-css/jest';

const css = readFileSync('node_modules/.cache/tailwind-out.css', 'utf8');
beforeEach(() => {
	registerCSS(css, { inlineVariables: false, inlineRem: 16 });
});

type Host = { props: Record<string, unknown>; children: (Host | string)[] };
const flat = (style: unknown) => Object.assign({}, ...[style].flat(Infinity).filter(Boolean));
const styleOf = (node: unknown) => flat((node as Host).props.style);
const kids = (node: unknown) => (node as Host).children.filter((child): child is Host => typeof child !== 'string');

const pct = (n: number) => `${n} %`;
type Props = Partial<Parameters<typeof Slider>[0]>;
const Margin = ({ value: start, onValueChange, ...props }: Props & { value?: number }) => {
	const [value, setValue] = useState(start ?? 100);
	return (
		<Slider
			accessibilityLabel="Marge"
			min={0}
			max={150}
			step={5}
			format={pct}
			value={value}
			onValueChange={(n) => {
				setValue(n);
				onValueChange?.(n);
			}}
			{...props}
		>
			<Slider.Track>
				<Slider.Range />
				<Slider.Thumb />
			</Slider.Track>
			<Slider.Marks>
				<Slider.Mark value={0} major>
					0
				</Slider.Mark>
				<Slider.Mark value={10} />
				<Slider.Mark value={75} major>
					75
				</Slider.Mark>
			</Slider.Marks>
		</Slider>
	);
};

const track = () => screen.getByRole('adjustable');
const handlers = () => track().props as Record<string, (event?: unknown) => unknown>;
const bar = () => kids(track())[0];
const range = () => kids(bar())[0];
const thumb = () => kids(bar())[1];
// The track measured 300 pt wide: 2 pt per percent of 0..150 (1 step of 5 = 10 pt).
const measure = async () => {
	await act(async () => handlers().onLayout?.({ nativeEvent: { layout: { x: 0, y: 0, width: 300, height: 44 } } }));
};
// Called as the screen reader does (fireEvent would first ask the touch handlers, without an event).
const step = async (actionName: string) => {
	await act(async () => handlers().onAccessibilityAction?.({ nativeEvent: { actionName } }));
};
const at = (x: number, t: number) => ({ nativeEvent: { pageX: x, pageY: 0, timestamp: t, locationX: x } });

test('a 44 pt touch area around the 6 pt bar; the range and the 24 pt thumb sit at the value; the root keeps 16 pt each side', async () => {
	await render(<Margin value={75} />);
	expect(styleOf(track())).toMatchObject({ height: 44, justifyContent: 'center' });
	expect(track().props.pointerEvents).toBe('box-only');
	expect(styleOf(bar())).toMatchObject({ height: 6, borderRadius: expect.any(Number) });
	expect(styleOf(range())).toMatchObject({ width: '50%' });
	expect(styleOf(thumb())).toMatchObject({ left: '50%', width: 24, height: 24, position: 'absolute', marginLeft: -12 });
	expect(styleOf(track().parent)).toMatchObject({ paddingInline: 16 });
});

test('a tap on the track jumps to that value (on the step grid) and commits it on lift', async () => {
	const onValueChange = jest.fn();
	const onValueCommitted = jest.fn();
	await render(<Margin onValueChange={onValueChange} onValueCommitted={onValueCommitted} />);
	await measure();
	const on = handlers();
	expect(on.onStartShouldSetResponder?.(at(62, 0))).toBe(true);
	await act(async () => on.onResponderGrant?.(at(62, 0))); // 62 pt = 31 % -> 30 on the 5-grid
	expect(onValueChange).toHaveBeenLastCalledWith(30);
	await act(async () => on.onResponderRelease?.(at(62, 80)));
	expect(onValueCommitted).toHaveBeenCalledTimes(1);
	expect(onValueCommitted).toHaveBeenLastCalledWith(30);
	expect(styleOf(thumb())).toMatchObject({ left: '20%' });
});

test('a drag moves the value step by step under the finger (never off the grid, clamped), commits once on lift', async () => {
	const onValueChange = jest.fn();
	const onValueCommitted = jest.fn();
	await render(<Margin value={50} onValueChange={onValueChange} onValueCommitted={onValueCommitted} />);
	await measure();
	const on = handlers();
	on.onStartShouldSetResponder?.(at(100, 0));
	await act(async () => on.onResponderGrant?.(at(100, 0)));
	expect(onValueChange).not.toHaveBeenCalled(); // pressed on the value itself: no change
	await act(async () => on.onResponderMove?.(at(104, 10))); // +4 pt: still 50
	expect(onValueChange).not.toHaveBeenCalled();
	await act(async () => on.onResponderMove?.(at(106, 20))); // +6 pt: 53 -> 55
	expect(onValueChange).toHaveBeenLastCalledWith(55);
	await act(async () => on.onResponderMove?.(at(147, 30))); // 73.5 -> 75
	expect(onValueChange).toHaveBeenLastCalledWith(75);
	expect(onValueChange.mock.calls.every(([n]) => n % 5 === 0)).toBe(true);
	await act(async () => on.onResponderMove?.(at(900, 40))); // past the end: max
	expect(onValueChange).toHaveBeenLastCalledWith(150);
	expect(onValueCommitted).not.toHaveBeenCalled();
	await act(async () => on.onResponderRelease?.(at(900, 50)));
	expect(onValueCommitted).toHaveBeenCalledTimes(1);
	expect(onValueCommitted).toHaveBeenLastCalledWith(150);
	expect(on.onResponderTerminationRequest?.()).toBe(false);
});

test('uncontrolled: defaultValue, then the slider keeps its own value', async () => {
	await render(
		<Slider defaultValue={40} accessibilityLabel="Volume">
			<Slider.Track>
				<Slider.Range />
				<Slider.Thumb />
			</Slider.Track>
		</Slider>,
	);
	expect(track().props.accessibilityValue).toEqual({ min: 0, max: 100, now: 40, text: '40' });
	await step('increment');
	expect(track().props.accessibilityValue).toMatchObject({ now: 41 });
});

test('disabled: no touch taken, steps ignored, dimmed, said disabled', async () => {
	const onValueChange = jest.fn();
	await render(<Margin disabled onValueChange={onValueChange} />);
	expect(handlers().onStartShouldSetResponder?.(at(10, 0))).toBe(false);
	await step('increment');
	expect(onValueChange).not.toHaveBeenCalled();
	expect(track().props.accessibilityState).toEqual({ disabled: true });
	expect(styleOf(track().parent).opacity).toBe(0.5);
});

test('iOS: an adjustable named, with min / max / now and the formatted text; VoiceOver steps it and reads it itself', async () => {
	const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => undefined);
	const onValueCommitted = jest.fn();
	await render(<Margin onValueCommitted={onValueCommitted} />);
	expect(track().props.accessibilityLabel).toBe('Marge');
	expect(track().props.accessible).toBe(true);
	expect(track().props.accessibilityValue).toEqual({ min: 0, max: 150, now: 100, text: '100 %' });
	expect(track().props.accessibilityActions).toEqual([{ name: 'increment' }, { name: 'decrement' }]);
	await step('increment');
	expect(track().props.accessibilityValue).toMatchObject({ now: 105, text: '105 %' });
	expect(onValueCommitted).toHaveBeenLastCalledWith(105);
	expect(announce).not.toHaveBeenCalled();
	announce.mockRestore();
});

test('Android: the same adjustable (a SeekBar), each step announced as formatted, since TalkBack skips a value given as text', async () => {
	const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => undefined);
	const before = Platform.OS;
	Platform.OS = 'android';
	try {
		await render(<Margin value={150} />);
		expect(track().props.accessibilityRole).toBe('adjustable');
		expect(track().props.accessibilityValue).toEqual({ min: 0, max: 150, now: 150, text: '150 %' });
		await step('increment'); // at max: stays
		expect(announce).toHaveBeenLastCalledWith('150 %');
		await step('decrement');
		expect(announce).toHaveBeenLastCalledWith('145 %');
	} finally {
		Platform.OS = before;
		announce.mockRestore();
	}
});

test('labelled by a visible Text (accessibilityLabelledBy), as the web aria-labelledby', async () => {
	await render(<Margin accessibilityLabel={undefined} accessibilityLabelledBy="lbl" />);
	expect(track().props.accessibilityLabelledBy).toBe('lbl');
});

test('reduced motion: nothing animates, the thumb lands under the finger at once either way', async () => {
	const layout = jest.spyOn(LayoutAnimation, 'configureNext');
	for (const reduced of [false, true]) {
		jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(reduced);
		await render(<Margin value={0} />);
		await measure();
		const on = handlers();
		on.onStartShouldSetResponder?.(at(150, 0));
		await act(async () => on.onResponderGrant?.(at(150, 0)));
		expect(styleOf(thumb())).toMatchObject({ left: '50%' });
		expect(typeof styleOf(thumb()).left).toBe('string'); // a plain style, no Animated value
	}
	expect(layout).not.toHaveBeenCalled();
	layout.mockRestore();
});

test('marks: hidden from screen readers, each at its percent, major taller, labels 12 pt muted with tabular figures', async () => {
	await render(<Margin />);
	const marks = track().parent ? kids(track().parent)[1] : undefined;
	expect(marks?.props.accessibilityElementsHidden).toBe(true);
	expect(marks?.props.importantForAccessibility).toBe('no-hide-descendants');
	expect(marks?.props.pointerEvents).toBe('none');
	expect(styleOf(marks)).toMatchObject({ height: 28, marginTop: -8 });
	const [zero, ten, mid] = kids(marks);
	expect(styleOf(zero)).toMatchObject({ left: '0%', width: 32, marginLeft: -16, position: 'absolute' });
	expect(styleOf(mid)).toMatchObject({ left: '50%' });
	expect(styleOf(kids(zero)[0])).toMatchObject({ height: 10, width: 2 });
	expect(styleOf(kids(ten)[0])).toMatchObject({ height: 6, width: 1 });
	expect(kids(ten)).toHaveLength(1);
	expect(styleOf(screen.getByText('75', { includeHiddenElements: true }))).toMatchObject({
		fontSize: 12,
		fontVariant: ['tabular-nums'],
	});
});

test('skeleton: the same box (16 pt sides, 44 pt track), the bar and thumb bones, the marks box', async () => {
	await render(
		<View testID="sk">
			<Slider.Skeleton>
				<Slider.Marks.Skeleton />
			</Slider.Skeleton>
		</View>,
	);
	const root = kids(screen.getByTestId('sk'))[0];
	expect(styleOf(root)).toMatchObject({ paddingInline: 16 });
	const [trackBox, marksBox] = kids(root);
	expect(styleOf(trackBox)).toMatchObject({ height: 44 });
	const [barBone, thumbBone] = kids(kids(trackBox)[0]);
	expect(styleOf(barBone)).toMatchObject({ height: 6 });
	expect(styleOf(thumbBone)).toMatchObject({ width: 24, height: 24 });
	expect(barBone?.props.accessibilityElementsHidden).toBe(true);
	expect(styleOf(marksBox)).toMatchObject({ height: 28, marginTop: -8 });
});
