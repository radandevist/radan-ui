import { readFileSync } from 'node:fs';

import { Callout } from '@radandevist/radan-ui/callout';
import { render, screen } from '@testing-library/react-native';
import { styled } from 'nativewind';
import { View } from 'react-native';
import { registerCSS } from 'react-native-css/jest';

const css = readFileSync('node_modules/.cache/tailwind-out.css', 'utf8');
beforeEach(() => {
	registerCSS(css, { inlineVariables: false, inlineRem: 16 });
});

const flat = (style: unknown) => Object.assign({}, ...[style].flat(Infinity).filter(Boolean));
type Node = { props: Record<string, unknown>; children: unknown[] };
const style = (node: unknown) => flat((node as Node).props.style);

const note = (tone: 'warning' | 'info') => (
	<View testID="wrap">
		<Callout tone={tone}>
			<Callout.Icon label={tone === 'warning' ? 'Warning' : 'Info'}>
				<View testID="glyph" />
			</Callout.Icon>
			<Callout.Text>Check the weight before paying.</Callout.Text>
		</Callout>
	</View>
);

test('one accessible note node; the tone is spoken in words (the icon label), then the text', async () => {
	await render(note('warning'));
	const root = (screen.getByTestId('wrap') as unknown as Node).children[0] as Node;
	expect(root.props.accessible).toBe(true);
	expect(root.props.role).toBe('note');
	expect(screen.getByLabelText('Warning')).toBeTruthy();
	expect(screen.getByText('Check the weight before paying.')).toBeTruthy();
	// the label comes before the text in the tree, so it is read first
	expect(root.children).toHaveLength(2);
	expect((root.children[0] as Node).props.accessibilityLabel).toBe('Warning');
});

test('the line: a row, top-aligned, 14 px gap; the text 15 px on a 20 px line, secondary foreground', async () => {
	await render(note('info'));
	const root = (screen.getByTestId('wrap') as unknown as Node).children[0];
	expect(style(root)).toMatchObject({ flexDirection: 'row', alignItems: 'flex-start', gap: 14 });
	const text = style(screen.getByText('Check the weight before paying.'));
	expect(text).toMatchObject({ fontSize: 15, lineHeight: 20, flexGrow: 1 });
	expect(String(text.color)).toMatch(/^#/);
});

test('the tone colours the glyph (warning amber, info blue), which fills the 20 px slot', async () => {
	await render(note('warning'));
	const warning = style(screen.getByTestId('glyph'));
	expect(warning).toMatchObject({ width: '100%', height: '100%', color: '#b35309' });
	expect(style(screen.getByTestId('glyph').parent)).toMatchObject({ width: 20, height: 20, flexShrink: 0 });
	await render(note('info'));
	expect(style(screen.getByTestId('glyph')).color).toBe('#00598a');
});

test('the skeleton: the same line frame, a 20 px icon bone, a 20 px text line box', async () => {
	await render(
		<>
			<View testID="real">{note('warning')}</View>
			<View testID="skeleton">
				<Callout.Skeleton>
					<Callout.Icon.Skeleton />
					<Callout.Text.Skeleton />
				</Callout.Skeleton>
			</View>
		</>,
	);
	const real = ((screen.getByTestId('real') as unknown as Node).children[0] as Node).children[0];
	const skeleton = (screen.getByTestId('skeleton') as unknown as Node).children[0] as Node;
	expect(style(skeleton)).toEqual(style(real));
	const [icon, text] = skeleton.children as Node[];
	expect(style(icon)).toMatchObject({ width: 20, height: 20 });
	expect(icon.props.accessibilityElementsHidden).toBe(true);
	expect(style(text.children[0])).toMatchObject({ height: 20 }); // = the real text's lineHeight
});

// The documented recipe for a real svg icon (lucide-react-native, react-native-svg): it takes `color` / `width` /
// `height` props, not a className, so the app wraps it once with NativeWind's `styled` and the slot's classes reach it.
const Svg = (props: { color?: string; width?: number | string; height?: number | string }) => (
	<View testID="svg" accessibilityHint={JSON.stringify(props)} />
);
const Icon = styled(Svg, {
	className: { target: false, nativeStyleMapping: { color: 'color', width: 'width', height: 'height' } },
});

test('an icon wrapped with styled() gets the tone colour and the slot size as props', async () => {
	await render(
		<Callout tone="warning">
			<Callout.Icon label="Warning">
				<Icon />
			</Callout.Icon>
			<Callout.Text>t</Callout.Text>
		</Callout>,
	);
	expect(JSON.parse(String(screen.getByTestId('svg').props.accessibilityHint))).toEqual({
		color: '#b35309',
		width: '100%',
		height: '100%',
	});
});
