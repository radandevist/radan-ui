import { readFileSync } from 'node:fs';

import { Input } from '@radandevist/radan-ui/input';
import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { Dimensions, Text, View } from 'react-native';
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

const flat = (style: unknown) => Object.assign({}, ...[style].flat(Infinity).filter(Boolean));
const field = (name = 'Name') => screen.getByLabelText(name);
const style = (name?: string) => flat(field(name).props.style);
// The box around the TextInput (issue #150): width, hairline, state rings, opacity.
const box = (name?: string) => flat((field(name).parent as unknown as { props: { style: unknown } }).props.style);

test("ShopKartOS's field: 44 px, input border, field fill, the hairline ring, 16 px text, the input radius", async () => {
	await render(<Input accessibilityLabel="Name" />);
	expect(style()).toMatchObject({
		height: 44,
		borderWidth: 1,
		borderColor: '#e4e4e7',
		fontSize: 16,
		paddingLeft: 12,
	});
	expect(String(style().backgroundColor)).toMatch(/^#/);
	expect(typeof style().borderRadius).toBe('number');
	expect(JSON.stringify(box().boxShadow)).toContain('#e3e3e3'); // the hairline, on the box
});

// Android fills every TextInput edge not set as padding / Left / Right / Top / Bottom… with the EditText theme padding
// (AndroidTextInputComponentDescriptor.h); `px-*` / `py-*` are padding-inline / padding-block, which it does not count,
// so the theme padding came back and cut the text at the top of the 44 px field (device report D2). Every edge is made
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

test('focus ring: ring border, background fill, a 3 px ring on the box while focused', async () => {
	await render(<Input accessibilityLabel="Name" />);
	const before = style();
	const boxBefore = box();
	await fireEvent(field(), 'focus');
	const focused = style();
	expect(focused.borderColor).not.toBe(before.borderColor);
	expect(focused.backgroundColor).toBe('#f7f7f7'); // bg-background (bg-field is the same in light)
	expect(JSON.stringify(box().boxShadow)).toContain('"spreadDistance":3');
	expect(JSON.stringify(box().boxShadow)).toContain('rgba(24, 24, 27, 0.3)'); // ring/30
	await fireEvent(field(), 'blur');
	expect(style()).toEqual(before);
	expect(box()).toEqual(boxBefore);
});

test('invalid: destructive border and 20 % ring; focused, the full destructive ring', async () => {
	await render(<Input accessibilityLabel="Name" invalid />);
	expect(style()).toMatchObject({ borderColor: '#b91c1c' });
	expect(JSON.stringify(box().boxShadow)).toContain('"spreadDistance":3');
	expect(JSON.stringify(box().boxShadow)).toContain('#b91c1c33'); // field-invalid-ring, 20 %
	await fireEvent(field(), 'focus');
	expect(style().borderColor).toBe('#b91c1c'); // destructive
	expect(JSON.stringify(box().boxShadow)).toContain('"color":"#b91c1c"}'); // the full destructive ring
});

test('disabled: not editable, announced disabled, 50 % opacity', async () => {
	await render(<Input accessibilityLabel="Name" disabled />);
	expect(field().props.editable).toBe(false);
	expect(field().props.accessibilityState).toMatchObject({ disabled: true });
	expect(box().opacity).toBe(0.5);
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
	expect(bs).toMatchObject({ height: 44, width: '100%', borderRadius: style().borderRadius });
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
	expect(JSON.stringify(box().boxShadow)).toContain('"spreadDistance":3');
	await fireEvent(field(), 'blur');
	expect(onBlur).toHaveBeenCalledTimes(1);
	expect(style()).toEqual(before);
});

// Issue #150 (device): after a tap the field lost its start padding and its text was cut, and stayed so after blur.
// React Native Android replaces the view's background drawable on every boxShadow change
// (BackgroundStyleApplicator.setBoxShadow → `view.background = …withNewShadows`), and Android's View.setBackground
// copies that drawable's padding onto the view: the CompositeBackgroundDrawable stacks the EditText's theme background,
// so the theme padding replaced ours. Fabric sends padding again only when the layout insets change, which a focus
// does not (an outline is not drawn around an EditText either). The hairline and the rings live on a View around the
// TextInput, which keeps no boxShadow; its border and fill colours change in place; padding, line height, height stay.
test('#150: the TextInput has no boxShadow in any state (its Android background is never replaced), and keeps its padding, line height and height', async () => {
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
	expect(states[0]).toMatchObject({ paddingTop: 4, paddingRight: 12, paddingBottom: 4, paddingLeft: 12, height: 44 });
	expect(states[0]!.boxShadow).toBeUndefined(); // the hairline and the rings are on the box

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

test("#150: the app's layout classes go to the box, the rest to the TextInput; the box adds no size of its own", async () => {
	await render(<Input accessibilityLabel="Name" className="mt-2 w-40 shrink px-4 text-sm shadow-none" />);
	expect(box()).toMatchObject({ marginTop: 8, width: 160, flexShrink: 1 });
	expect(style()).toMatchObject({ width: '100%', height: 44, paddingLeft: 16, fontSize: 14 });
	expect(style()).not.toHaveProperty('marginTop');
	expect(box()).not.toHaveProperty('height');
	expect(box()).not.toHaveProperty('paddingLeft');
	expect(box()).not.toHaveProperty('borderWidth');
});

// #151 review: the ring follows the field's corners (rounded-* on both), and hiding or fading the field hides the box
// with its hairline (hidden / invisible / opacity-*, variants included, on the box).
test('#150: rounded-* on both box and field; hidden / opacity-* on the box, variants included', async () => {
	await render(<Input accessibilityLabel="Name" className="rounded-full opacity-60" />);
	expect(box().borderRadius).toBe(style().borderRadius);
	expect(box().borderRadius).toBeGreaterThan(100); // rounded-full, not the input's 12 px
	expect(box().opacity).toBe(0.6);
	expect(style()).not.toHaveProperty('opacity');
	await render(<Input accessibilityLabel="Name" className="max-md:hidden" />);
	// Hidden: the query has to look at hidden elements. Jest's window is 750 pt wide, below md.
	const hidden = screen.getByLabelText('Name', { includeHiddenElements: true });
	expect(flat((hidden.parent as unknown as { props: { style: unknown } }).props.style)).toMatchObject({
		display: 'none',
	});
	expect(flat(hidden.props.style)).not.toHaveProperty('display');
});

test('#150: size-* / aspect-* on both, arbitrary margins on the box', async () => {
	await render(<Input accessibilityLabel="Name" className="size-10 [margin-top:6px]" />);
	expect(box()).toMatchObject({ width: 40, height: 40, marginTop: 6 });
	expect(style()).toMatchObject({ width: 40, height: 40 });
	expect(style()).not.toHaveProperty('marginTop');
});

test('a tablet width keeps the field and its bone at 44 px (no md: 40 px under the touch target)', async () => {
	const phone = Dimensions.get('window');
	Dimensions.set({ window: { ...phone, width: 1024 }, screen: { ...phone, width: 1024 } });
	try {
		await render(<Input accessibilityLabel="Name" />);
		expect(style().height).toBe(44);
		await render(
			<View testID="wrap">
				<Input.Skeleton />
			</View>,
		);
		const bone = (screen.getByTestId('wrap') as unknown as { children: { props: Record<string, unknown> }[] })
			.children[0];
		expect(flat(bone.props.style).height).toBe(44);
	} finally {
		Dimensions.set({ window: phone, screen: phone });
	}
});
