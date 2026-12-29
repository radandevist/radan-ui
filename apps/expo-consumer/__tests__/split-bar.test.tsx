import { readFileSync } from 'node:fs';

import { SplitBar } from '@radandevist/radan-ui/split-bar';
import { render, screen } from '@testing-library/react-native';
import { Text, View } from 'react-native';
import { registerCSS } from 'react-native-css/jest';

const css = readFileSync('node_modules/.cache/tailwind-out.css', 'utf8');
beforeEach(() => {
	registerCSS(css, { inlineVariables: false, inlineRem: 16 });
});

const flat = (style: unknown) => Object.assign({}, ...[style].flat(Infinity).filter(Boolean));
type Node = { props: Record<string, unknown>; children: unknown[] };
const style = (node: unknown) => flat((node as Node).props.style);

test('one accessible node: the label, then each name with its whole-percent share, like the web list', async () => {
	await render(
		<SplitBar label="Price per piece" locale="fr">
			<SplitBar.Segment value={71} tone="chart-1">
				Purchase
			</SplitBar.Segment>
			<SplitBar.Segment value={29} tone="chart-2">
				Shipping
			</SplitBar.Segment>
		</SplitBar>,
	);
	const bar = screen.getByLabelText('Price per piece');
	expect(bar.props.accessible).toBe(true);
	const percent = new Intl.NumberFormat('fr', { style: 'percent' });
	expect(bar.props.accessibilityValue.text).toBe(`Purchase ${percent.format(0.71)}, Shipping ${percent.format(0.29)}`);
});

test('segments: flexGrow = value, chart fill, 4 px minimum, the bar 8 px high, 2 px gap, 6 px radius', async () => {
	await render(
		<SplitBar label="bar" locale="en">
			<SplitBar.Segment value={3} tone="chart-1">
				a
			</SplitBar.Segment>
			<SplitBar.Segment value={1} tone="chart-3">
				b
			</SplitBar.Segment>
		</SplitBar>,
	);
	const bar = screen.getByLabelText('bar') as unknown as Node;
	expect(style(bar)).toMatchObject({
		flexDirection: 'row',
		height: 8,
		width: '100%',
		gap: 2,
		borderRadius: 6,
		overflow: 'hidden',
	});
	const [a, b] = bar.children as Node[];
	expect(style(a)).toMatchObject({ flexGrow: 3, minWidth: 4, height: '100%', backgroundColor: '#2563eb' });
	expect(style(b).flexGrow).toBe(1);
	expect(style(b).backgroundColor).not.toBe(style(a).backgroundColor);
});

test('edge cases, shared with web: zero / negative / NaN dropped, < 1 % reads "< 1 %", shares add to 100', async () => {
	await render(
		<SplitBar label="edge" locale="en">
			<SplitBar.Segment value={0} tone="chart-1">
				zero
			</SplitBar.Segment>
			<SplitBar.Segment value={-5} tone="chart-2">
				negative
			</SplitBar.Segment>
			<SplitBar.Segment value={Number.NaN} tone="chart-2">
				nan
			</SplitBar.Segment>
			<>
				<SplitBar.Segment value={999} tone="chart-3">
					big
				</SplitBar.Segment>
				{[
					<SplitBar.Segment key="s" value={1} tone="chart-4">
						<Text>small</Text>
					</SplitBar.Segment>,
				]}
			</>
		</SplitBar>,
	);
	const bar = screen.getByLabelText('edge') as unknown as Node;
	expect(bar.children).toHaveLength(2);
	expect(bar.props.accessibilityValue).toEqual({ text: 'big 100%, small < 1%' });
});

test('a segment wrapped in another component is dropped, with a dev warning', async () => {
	const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
	const Wrapped = () => (
		<SplitBar.Segment value={1} tone="chart-1">
			x
		</SplitBar.Segment>
	);
	await render(
		<SplitBar label="wrapped" locale="en">
			<Wrapped />
		</SplitBar>,
	);
	expect(warn.mock.calls.some(([m]) => String(m).includes('SplitBar'))).toBe(true);
	warn.mockRestore();
});

test('nothing to split: no segment, an outlined track (the hairline ring), not a filled bone', async () => {
	await render(
		<SplitBar label="empty" locale="en">
			<SplitBar.Segment value={0} tone="chart-1">
				zero
			</SplitBar.Segment>
		</SplitBar>,
	);
	const bar = screen.getByLabelText('empty') as unknown as Node;
	expect(bar.children ?? []).toHaveLength(0);
	expect(JSON.stringify(style(bar).boxShadow)).toContain('#e3e3e3');
	expect(style(bar).backgroundColor).toBeUndefined();
});

test('legend: an 8 px dot, 2 px radius, the tone fill, hidden; its skeleton the same box', async () => {
	await render(
		<View testID="wrap">
			<SplitBar.Legend tone="chart-1" />
			<SplitBar.Legend.Skeleton />
		</View>,
	);
	const [dot, bone] = (screen.getByTestId('wrap') as unknown as Node).children as Node[];
	expect(style(dot)).toMatchObject({ width: 8, height: 8, borderRadius: 2, backgroundColor: '#2563eb' });
	expect(dot.props.accessibilityElementsHidden).toBe(true);
	expect(style(bone)).toMatchObject({ width: 8, height: 8, borderRadius: 2 });
});

test('the skeleton: one hidden bone with the bar height, width and radius', async () => {
	await render(
		<View testID="wrap">
			<SplitBar.Skeleton />
		</View>,
	);
	const bone = (screen.getByTestId('wrap') as unknown as Node).children[0] as Node;
	expect(style(bone)).toMatchObject({ height: 8, width: '100%', borderRadius: 6 });
	expect(bone.props.importantForAccessibility).toBe('no-hide-descendants');
});

test('two fragments with the same keys keep their own segments, and a removed one goes', async () => {
	const error = jest.spyOn(console, 'error').mockImplementation(() => undefined);
	const list = (prefix: string, ids: string[]) =>
		ids.map((id) => (
			<SplitBar.Segment key={id} value={10} tone="chart-1">
				{`${prefix}${id}`}
			</SplitBar.Segment>
		));
	const bar = (a: string[], b: string[]) => (
		<SplitBar label="Split" locale="en">
			<>{list('a', a)}</>
			<>{list('b', b)}</>
		</SplitBar>
	);
	await render(bar(['1', '2'], ['1', '2']));
	await screen.rerender(bar([], ['2']));
	const spoken = String(screen.getByLabelText('Split').props.accessibilityValue.text);
	expect(spoken).toContain('b2');
	expect(spoken).not.toMatch(/a1|a2|b1/);
	expect(error).not.toHaveBeenCalled();
	error.mockRestore();
});
