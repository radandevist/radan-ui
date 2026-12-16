import { readFileSync } from 'node:fs';

import { Input } from '@radandevist/radan-ui/input';
import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { Text, View } from 'react-native';
import { registerCSS } from 'react-native-css/jest';

const css = readFileSync('node_modules/.cache/tailwind-out.css', 'utf8');
beforeEach(() => {
	registerCSS(css, { inlineVariables: false, inlineRem: 16 });
});

const flat = (style: unknown) => Object.assign({}, ...[style].flat(Infinity).filter(Boolean));
const field = (name = 'Name') => screen.getByLabelText(name);
const style = (name?: string) => flat(field(name).props.style);

test("ShopKartOS's field: 36 px, input border, field fill, the hairline ring, 16 px text, the input radius", async () => {
	await render(<Input accessibilityLabel="Name" />);
	expect(style()).toMatchObject({
		height: 36,
		borderWidth: 1,
		borderColor: '#e4e4e7',
		fontSize: 16,
		paddingLeft: 12,
	});
	expect(String(style().backgroundColor)).toMatch(/^#/);
	expect(typeof style().borderRadius).toBe('number');
	expect(JSON.stringify(style().boxShadow)).toContain('#e3e3e3');
});

// Android fills every TextInput edge not set as padding / Left / Right / Top / Bottom… with the EditText theme padding
// (AndroidTextInputComponentDescriptor.h); `px-*` / `py-*` are padding-inline / padding-block, which it does not count,
// so the theme padding came back and cut the text at the top of the 36 px field (device report D2). Every edge is made
// physical after the className resolves, the app's own `px-*` / `py-*` included (tailwind-merge drops ours for them).
const logical = [
	'paddingInline',
	'paddingBlock',
	'paddingInlineStart',
	'paddingHorizontal',
	'paddingVertical',
	'padding',
];
test('Android: the text box sets the edges Android counts (12 / 4 px from px-3 py-1), no font padding, centred', async () => {
	await render(<Input accessibilityLabel="Name" />);
	expect(style()).toMatchObject({
		paddingTop: 4,
		paddingRight: 12,
		paddingBottom: 4,
		paddingLeft: 12,
		includeFontPadding: false,
		textAlignVertical: 'center',
	});
	for (const key of logical) {
		expect(style()).not.toHaveProperty(key);
	}
});

test("Android: an app's px-4 py-2 lands on the physical edges too", async () => {
	await render(<Input accessibilityLabel="Name" className="px-4 py-2" />);
	expect(style()).toMatchObject({ paddingTop: 8, paddingRight: 16, paddingBottom: 8, paddingLeft: 16 });
	for (const key of logical) {
		expect(style()).not.toHaveProperty(key);
	}
});

test('placeholder colour: the muted foreground token', async () => {
	await render(
		<View>
			<Input accessibilityLabel="Name" placeholder="Your name" />
			<Text className="text-muted-foreground">muted</Text>
		</View>,
	);
	expect(field().props.placeholderTextColor).toBe(flat(screen.getByText('muted').props.style).color);
});

test('value / onValueChange: called with the text', async () => {
	const onValueChange = jest.fn();
	await render(<Input accessibilityLabel="Name" value="A" onValueChange={onValueChange} />);
	fireEvent.changeText(field(), 'Ada');
	expect(onValueChange).toHaveBeenCalledWith('Ada');
	expect(field().props.value).toBe('A');
});

test('focus ring: ring border, background fill, a 3 px outline ring while focused', async () => {
	await render(<Input accessibilityLabel="Name" />);
	const before = style();
	await fireEvent(field(), 'focus');
	const focused = style();
	expect(focused.borderColor).not.toBe(before.borderColor);
	expect(focused.backgroundColor).toBe('#f7f7f7'); // bg-background (bg-field is the same in light)
	expect(focused).toMatchObject({ outlineWidth: 3, outlineColor: 'rgba(24, 24, 27, 0.3)' }); // ring/30
	expect(before).toMatchObject({ outlineWidth: 3, outlineColor: '#0000' }); // there, transparent
	await fireEvent(field(), 'blur');
	expect(style()).toEqual(before);
});

test('invalid: destructive border and 20 % ring; focused, the full destructive ring', async () => {
	await render(<Input accessibilityLabel="Name" invalid />);
	expect(style()).toMatchObject({ borderColor: '#b91c1c' });
	expect(style()).toMatchObject({ outlineWidth: 3, outlineColor: '#b91c1c33' }); // field-invalid-ring, 20 %
	await fireEvent(field(), 'focus');
	expect(style().borderColor).toBe('#b91c1c'); // destructive
	expect(style().outlineColor).toBe('#b91c1c'); // the full destructive ring
});

test('disabled: not editable, announced disabled, 50 % opacity', async () => {
	await render(<Input accessibilityLabel="Name" disabled />);
	expect(field().props.editable).toBe(false);
	expect(field().props.accessibilityState).toMatchObject({ disabled: true });
	expect(style().opacity).toBe(0.5);
});

test('type maps to the keyboard: email, password, tel, url, number, search; inputMode wins', async () => {
	const cases = [
		['email', { inputMode: 'email', autoCapitalize: 'none', autoCorrect: false }],
		['password', { secureTextEntry: true, autoCapitalize: 'none' }],
		['tel', { inputMode: 'tel' }],
		['url', { inputMode: 'url', autoCapitalize: 'none' }],
		['number', { inputMode: 'decimal' }],
		['search', { inputMode: 'search', enterKeyHint: 'search' }],
	] as const;
	for (const [type, props] of cases) {
		await render(<Input accessibilityLabel={type} type={type} />);
		expect(field(type).props).toMatchObject(props);
	}
	await render(<Input accessibilityLabel="n" type="number" inputMode="numeric" />);
	expect(field('n').props.inputMode).toBe('numeric');
});

test('label association: nativeID + accessibilityLabelledBy reach the TextInput', async () => {
	await render(
		<View>
			<Text nativeID="name-label">Name</Text>
			<Input accessibilityLabel="Name" accessibilityLabelledBy="name-label" />
		</View>,
	);
	expect(field().props.accessibilityLabelledBy).toBe('name-label');
});

test('the skeleton: one hidden bone, the field height and radius', async () => {
	await render(
		<View testID="wrap">
			<Input accessibilityLabel="Name" />
			<Input.Skeleton />
		</View>,
	);
	const bone = (screen.getByTestId('wrap') as unknown as { children: { props: Record<string, unknown> }[] })
		.children[1];
	const bs = flat(bone.props.style);
	expect(bs).toMatchObject({ height: 36, width: '100%', borderRadius: style().borderRadius });
	expect(bone.props.importantForAccessibility).toBe('no-hide-descendants');
});

test('invalid is visual only on native: the error reaches the screen reader through accessibilityHint', async () => {
	await render(<Input accessibilityLabel="Email" invalid accessibilityHint="Enter a valid email address" />);
	expect(field('Email').props.accessibilityHint).toBe('Enter a valid email address');
});

test("the consumer's onFocus / onBlur run and the focus ring still shows", async () => {
	const onFocus = jest.fn();
	const onBlur = jest.fn();
	await render(<Input accessibilityLabel="Name" onFocus={onFocus} onBlur={onBlur} />);
	const before = style();
	await fireEvent(field(), 'focus');
	expect(onFocus).toHaveBeenCalledTimes(1);
	expect(style().borderColor).not.toBe(before.borderColor);
	expect(style().outlineColor).toBe('rgba(24, 24, 27, 0.3)');
	await fireEvent(field(), 'blur');
	expect(onBlur).toHaveBeenCalledTimes(1);
	expect(style()).toEqual(before);
});

// Issue #150 (device): after a tap the field lost its start padding and its text was cut, and stayed so after blur.
// React Native Android replaces the view's background drawable on every boxShadow change
// (BackgroundStyleApplicator.setBoxShadow → `view.background = …withNewShadows`), and Android's View.setBackground
// copies that drawable's padding onto the view: the CompositeBackgroundDrawable stacks the EditText's theme background,
// so the theme padding replaced ours. Fabric sends padding again only when the layout insets change, which a focus
// does not. Border, fill and outline colours are changed in place, so the state ring is an outline and the boxShadow
// (the hairline) is one value in every state; padding, line height and height stay too.
test('#150: every state keeps one boxShadow (the Android background is never replaced), the padding, line height and height', async () => {
	const kept = ({
		boxShadow,
		paddingTop,
		paddingRight,
		paddingBottom,
		paddingLeft,
		lineHeight,
		height,
	}: Record<string, unknown>) => ({
		boxShadow,
		paddingTop,
		paddingRight,
		paddingBottom,
		paddingLeft,
		lineHeight,
		height,
	});
	const states: Record<string, unknown>[] = [];
	const visit = async (element: ReactElement) => {
		const { unmount } = await render(element);
		states.push(kept(style()));
		await fireEvent(field(), 'focus');
		states.push(kept(style()));
		await fireEvent(field(), 'blur');
		states.push(kept(style()));
		await unmount();
	};
	await visit(<Input accessibilityLabel="Name" value="radan@example" />);
	await visit(<Input accessibilityLabel="Name" />);
	await visit(<Input accessibilityLabel="Name" value="034 12" invalid />);
	await visit(<Input accessibilityLabel="Name" value="034 12" disabled />);
	for (const state of states) {
		expect(state).toEqual(states[0]);
	}
	expect(states[0]).toMatchObject({ paddingTop: 4, paddingRight: 12, paddingBottom: 4, paddingLeft: 12, height: 36 });

	// The app's px-4 py-2: its own padding, kept the same way.
	const own: Record<string, unknown>[] = [];
	await render(<Input accessibilityLabel="Name" value="radan@example" className="px-4 py-2" />);
	own.push(kept(style()));
	await fireEvent(field(), 'focus');
	own.push(kept(style()));
	await fireEvent(field(), 'blur');
	own.push(kept(style()));
	for (const state of own) {
		expect(state).toEqual(own[0]);
	}
	expect(own[0]).toMatchObject({ paddingTop: 8, paddingRight: 16, paddingBottom: 8, paddingLeft: 16 });
});
