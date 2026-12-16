import { readFileSync } from 'node:fs';

import { DataRow } from '@radandevist/radan-ui/data-row';
import { SplitBar } from '@radandevist/radan-ui/split-bar';
import { render, screen } from '@testing-library/react-native';
import { Text, View } from 'react-native';
import { registerCSS } from 'react-native-css/jest';

const css = readFileSync('node_modules/.cache/tailwind-out.css', 'utf8');
beforeEach(() => {
	registerCSS(css, { inlineVariables: false, inlineRem: 16 });
});

const flat = (style: unknown) => Object.assign({}, ...[style].flat(Infinity).filter(Boolean));
type Node = { props: Record<string, unknown>; children: unknown[]; type: unknown };
const style = (node: unknown) => flat((node as Node).props.style);

const row = (
	<DataRow>
		<DataRow.Label>
			<DataRow.Icon>
				<View testID="glyph" />
			</DataRow.Icon>
			Purchase
			<DataRow.Mark>
				<SplitBar.Legend tone="chart-1" />
			</DataRow.Mark>
			<DataRow.Hint>paid on 12/03</DataRow.Hint>
		</DataRow.Label>
		<DataRow.Secondary>16,8 ¥</DataRow.Secondary>
		<DataRow.Value>12 000 Ar</DataRow.Value>
	</DataRow>
);

test('the parts: label text, hint, secondary and value are Texts, read in order', async () => {
	await render(row);
	expect(screen.getByText('Purchase')).toBeTruthy();
	expect(screen.getByText('paid on 12/03')).toBeTruthy();
	expect(screen.getByText('16,8 ¥')).toBeTruthy();
	expect(screen.getByText('12 000 Ar')).toBeTruthy();
});

test('the sheet option values: 15 px text on a 20 px line, 13 px secondary, 12 px hint, tabular value', async () => {
	await render(row);
	expect(style(screen.getByText('Purchase'))).toMatchObject({ fontSize: 15, lineHeight: 20 });
	expect(screen.getByText('Purchase').props.numberOfLines).toBe(1);
	expect(style(screen.getByText('16,8 ¥'))).toMatchObject({ fontSize: 13, lineHeight: 20, fontWeight: 500 });
	expect(style(screen.getByText('paid on 12/03'))).toMatchObject({ fontSize: 12, lineHeight: 16 });
	const value = style(screen.getByText('12 000 Ar'));
	expect(value).toMatchObject({ fontSize: 15, lineHeight: 20, fontWeight: 600, flexShrink: 0 });
	expect(value.fontVariant).toEqual(['tabular-nums']);
	expect(style(screen.getByText('16,8 ¥')).fontVariant).toEqual(['tabular-nums']);
});

// Device report D4 / D5. The list's `leading-5` sets `--tw-leading`, inherited by every Text below and multiplied by the
// font size: a bare `text-xs` hint got a 240 px line and the row grew to ~300 dp. And a Text does not shrink by default
// on native: a long label pushed its mark over the value instead of being cut.
test('inside a list: the hint keeps its 16 px line; the label text shrinks (cut) so the mark stays beside it', async () => {
	await render(<DataRow.List>{row}</DataRow.List>);
	expect(style(screen.getByText('paid on 12/03'))).toMatchObject({ fontSize: 12, lineHeight: 16 });
	expect(style(screen.getByText('Purchase'))).toMatchObject({ lineHeight: 20, flexShrink: 1, minWidth: 0 });
});

test("an app's text-xs Text inside DataRow.Mark in a list gets its normal 16 px line; the list carries no type", async () => {
	await render(
		<DataRow.List>
			<DataRow>
				<DataRow.Label>
					Purchase
					<DataRow.Mark>
						<Text className="text-xs">app</Text>
					</DataRow.Mark>
				</DataRow.Label>
				<DataRow.Value>1</DataRow.Value>
			</DataRow>
		</DataRow.List>,
	);
	expect(style(screen.getByText('app'))).toMatchObject({ fontSize: 12, lineHeight: 16 });
	expect(JSON.stringify(screen.toJSON())).not.toContain('"lineHeight":300');
});

test('the icon: a 20 px muted slot hidden from the screen reader; the glyph fills it', async () => {
	await render(row);
	const glyph = screen.getByTestId('glyph', { includeHiddenElements: true });
	const slot = glyph.parent as unknown as Node;
	expect(style(slot)).toMatchObject({ width: 20, height: 20, flexShrink: 0 });
	expect(slot.props.importantForAccessibility).toBe('no-hide-descendants');
	expect(style(glyph)).toMatchObject({ width: '100%', height: '100%' });
});

test('the row is a row: label and values side by side, 8 px apart; label gap 14 px', async () => {
	await render(<View testID="wrap">{row}</View>);
	const root = (screen.getByTestId('wrap') as unknown as Node).children[0];
	expect(style(root)).toMatchObject({ flexDirection: 'row', alignItems: 'center', gap: 8 });
	const label = (root as Node).children[0];
	expect(style(label)).toMatchObject({ flexDirection: 'row', gap: 14, flexGrow: 1, flexShrink: 1 });
});

test('the legend dot inside the mark: 8 px, 2 px radius, the chart-1 fill, hidden', async () => {
	await render(row);
	const mark = (screen.getByText('Purchase').parent as unknown as Node).children[1] as Node;
	const dot = mark.children[0] as Node;
	expect(style(dot)).toMatchObject({ height: 8, borderRadius: 2 });
	expect(String(style(dot).backgroundColor)).toMatch(/^(#|rgba?\()/);
	expect(dot.props.accessibilityElementsHidden).toBe(true);
	expect(style(mark)).toMatchObject({ flexShrink: 0 });
});

const list = (variant?: 'divided' | 'plain') => (
	<View testID="wrap">
		<DataRow.List variant={variant}>
			<DataRow>
				<DataRow.Label>A</DataRow.Label>
				<DataRow.Value>1</DataRow.Value>
			</DataRow>
			<DataRow>
				<DataRow.Label>B</DataRow.Label>
				<DataRow.Value>2</DataRow.Value>
			</DataRow>
			<DataRow>
				<DataRow.Label>C</DataRow.Label>
				<DataRow.Value>3</DataRow.Value>
			</DataRow>
		</DataRow.List>
	</View>
);

test('divided list: 12 px rows with a 1 px hairline between them (2 for 3 rows), none outside', async () => {
	await render(list());
	const children = ((screen.getByTestId('wrap') as unknown as Node).children[0] as Node).children as Node[];
	expect(children).toHaveLength(5);
	for (const i of [0, 2, 4]) {
		expect(style(children[i])).toMatchObject({ paddingBlock: 12, flexDirection: 'row' });
	}
	for (const i of [1, 3]) {
		expect(style(children[i])).toMatchObject({ height: 1 });
		expect(String(style(children[i]).backgroundColor)).toMatch(/^#/);
	}
});

test('plain list: 8 px rows, no hairline; a row outside a list has no padding', async () => {
	await render(list('plain'));
	const children = ((screen.getByTestId('wrap') as unknown as Node).children[0] as Node).children as Node[];
	expect(children).toHaveLength(3);
	expect(style(children[0])).toMatchObject({ paddingBlock: 8 });
	await render(
		<View testID="alone">
			<DataRow>
				<DataRow.Value>1</DataRow.Value>
			</DataRow>
		</View>,
	);
	expect(style((screen.getByTestId('alone') as unknown as Node).children[0]).paddingBlock).toBeUndefined();
});

test('skeleton: a busy region with the real list padding and hairlines; each bone matches its real line box', async () => {
	await render(
		<View testID="wrap">
			<DataRow.List.Skeleton label="Loading rows">
				<DataRow.Skeleton>
					<DataRow.Label.Skeleton>
						<DataRow.Icon.Skeleton />
						<DataRow.Mark>
							<SplitBar.Legend.Skeleton />
						</DataRow.Mark>
						<DataRow.Hint.Skeleton />
					</DataRow.Label.Skeleton>
					<DataRow.Secondary.Skeleton />
					<DataRow.Value.Skeleton />
				</DataRow.Skeleton>
				<DataRow.Skeleton>
					<DataRow.Label.Skeleton />
					<DataRow.Value.Skeleton />
				</DataRow.Skeleton>
			</DataRow.List.Skeleton>
		</View>,
	);
	const region = screen.getByLabelText('Loading rows', { hidden: true });
	expect(region.props.accessibilityState).toMatchObject({ busy: true });
	const children = (region as unknown as Node).children as Node[];
	expect(children).toHaveLength(3);
	expect(style(children[0])).toMatchObject({ paddingBlock: 12, flexDirection: 'row', gap: 8 });
	expect(style(children[1])).toMatchObject({ height: 1 });
	// label (icon + body), secondary box, value box
	const [label, secondary, value] = children[0].children as Node[];
	expect(style(label)).toMatchObject({ flexDirection: 'row', gap: 14 });
	const [icon, body] = label.children as Node[];
	expect(style(icon)).toMatchObject({ width: 20, height: 20 });
	const [line, hint] = (body as Node).children as Node[];
	expect(style((line as Node).children[0])).toMatchObject({ height: 20 }); // the 15 px text's 20 px line
	expect(style(hint)).toMatchObject({ height: 16 }); // the 12 px hint's 16 px line
	expect(style(secondary)).toMatchObject({ height: 20 });
	expect(style(value)).toMatchObject({ height: 20 });
});

test('the real row and its skeleton row resolve to the same row style (same height drivers)', async () => {
	await render(
		<>
			<View testID="real">
				<DataRow.List>
					<DataRow>
						<DataRow.Value>1</DataRow.Value>
					</DataRow>
				</DataRow.List>
			</View>
			<View testID="skeleton">
				<DataRow.List.Skeleton>
					<DataRow.Skeleton>
						<DataRow.Value.Skeleton />
					</DataRow.Skeleton>
				</DataRow.List.Skeleton>
			</View>
		</>,
	);
	const real = ((screen.getByTestId('real') as unknown as Node).children[0] as Node).children[0];
	const skeleton = ((screen.getByTestId('skeleton') as unknown as Node).children[0] as Node).children[0];
	expect(style(skeleton)).toEqual(style(real));
	expect(style(screen.getByText('1')).lineHeight).toBe(20);
	expect(style((skeleton as Node).children[0]).height).toBe(20);
});

test('rows inside fragments and arrays are rows of the list: hairlines between all of them, unique keys', async () => {
	const error = jest.spyOn(console, 'error').mockImplementation(() => undefined);
	await render(
		<View testID="wrap">
			<DataRow.List>
				<>
					<DataRow>
						<DataRow.Value>1</DataRow.Value>
					</DataRow>
					<DataRow>
						<DataRow.Value>2</DataRow.Value>
					</DataRow>
				</>
				<>
					<DataRow>
						<DataRow.Value>3</DataRow.Value>
					</DataRow>
				</>
				{[4, 5].map((n) => (
					<DataRow key={n}>
						<DataRow.Value>{n}</DataRow.Value>
					</DataRow>
				))}
			</DataRow.List>
		</View>,
	);
	const children = ((screen.getByTestId('wrap') as unknown as Node).children[0] as Node).children as Node[];
	expect(children).toHaveLength(9); // 5 rows, 4 hairlines
	for (const i of [1, 3, 5, 7]) {
		expect(style(children[i])).toMatchObject({ height: 1 });
	}
	expect(error.mock.calls.some(([m]) => String(m).includes('same key'))).toBe(false);
	error.mockRestore();
});
