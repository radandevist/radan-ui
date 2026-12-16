import { readFileSync } from 'node:fs';

import { Tabs } from '@radandevist/radan-ui/tabs';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Dimensions, Text, View } from 'react-native';
import { registerCSS } from 'react-native-css/jest';

const css = readFileSync('node_modules/.cache/tailwind-out.css', 'utf8');
beforeEach(() => {
	registerCSS(css, { inlineVariables: false, inlineRem: 16 });
});

type Host = { props: Record<string, unknown>; children: (Host | string)[] };
const flat = (style: unknown) => Object.assign({}, ...[style].flat(Infinity).filter(Boolean));
const styleOf = (node: unknown) => flat((node as Host).props.style);
const kids = (node: unknown) => (node as Host).children.filter((child): child is Host => typeof child !== 'string');
const resolved = async (className: string) => {
	await render(<View testID="ref" className={className} />);
	return styleOf(screen.getByTestId('ref'));
};

const Bar = ({
	variant,
	value,
	onValueChange,
}: {
	variant?: 'underline' | 'segmented';
	value?: string;
	onValueChange?: (value: string) => void;
}) => (
	<Tabs defaultValue={value === undefined ? 'orders' : undefined} value={value} onValueChange={onValueChange}>
		<Tabs.List variant={variant}>
			<Tabs.Tab value="orders">
				<View testID="icon" />
				Commandes
				<Tabs.Count>3</Tabs.Count>
			</Tabs.Tab>
			<Tabs.Tab value="stock">Stock</Tabs.Tab>
			<Tabs.Tab value="off" disabled>
				Archivés
			</Tabs.Tab>
		</Tabs.List>
		<Tabs.Panel value="orders">
			<Text>Orders view</Text>
		</Tabs.Panel>
		<Tabs.Panel value="stock">
			<Text>Stock view</Text>
		</Tabs.Panel>
	</Tabs>
);

// The bar is a role container (a ScrollView), not one accessible element (getByRole skips it): the first tab's
// grandparent. Its look is the ScrollView's `contentContainerStyle` (Jest's ScrollView does not pass it down).
const firstTab = () => screen.getAllByRole('tab')[0] as unknown as { parent: Host & { parent: Host } };
const tablist = () => firstTab().parent.parent;
const listContent = () => flat(tablist().props.contentContainerStyle);
const tab = (name: string | RegExp) => screen.getByRole('tab', { name });

test('a tablist of tabs, the active one selected; a press selects (uncontrolled) and shows its panel only', async () => {
	const onValueChange = jest.fn();
	await render(<Bar onValueChange={onValueChange} />);
	expect(tablist()).toBeTruthy();
	expect(screen.getAllByRole('tab')).toHaveLength(3);
	expect(tab(/Commandes/).props.accessibilityState).toMatchObject({ selected: true, disabled: false });
	expect(tab('Stock').props.accessibilityState).toMatchObject({ selected: false });
	expect(screen.getByText('Orders view')).toBeTruthy();
	expect(screen.queryByText('Stock view')).toBeNull();
	await fireEvent.press(tab('Stock'));
	expect(onValueChange).toHaveBeenCalledWith('stock');
	expect(tab('Stock').props.accessibilityState).toMatchObject({ selected: true });
	expect(screen.getByText('Stock view')).toBeTruthy();
	expect(screen.queryByText('Orders view')).toBeNull();
});

test('the tab reads its label then its count (one accessible tab)', async () => {
	await render(<Bar />);
	expect(screen.getByRole('tab', { name: /Commandes.*3/ })).toBeTruthy();
});

test('controlled: the bar follows `value`, a press only asks', async () => {
	const onValueChange = jest.fn();
	await render(<Bar value="orders" onValueChange={onValueChange} />);
	await fireEvent.press(tab('Stock'));
	expect(onValueChange).toHaveBeenCalledWith('stock');
	expect(tab(/Commandes/).props.accessibilityState).toMatchObject({ selected: true });
});

test('a disabled tab: announced disabled, dimmed, a press does nothing', async () => {
	const onValueChange = jest.fn();
	await render(<Bar onValueChange={onValueChange} />);
	const off = tab('Archivés');
	expect(off.props.accessibilityState).toMatchObject({ disabled: true, selected: false });
	expect(styleOf(off).opacity).toBe(0.5);
	await fireEvent.press(off);
	expect(onValueChange).not.toHaveBeenCalled();
});

test('the bar scrolls sideways (the web overflow-x-auto) with no scroll bar; its content carries the look', async () => {
	await render(<Bar />);
	const list = tablist();
	expect(list.props.horizontal).toBe(true);
	expect(list.props.showsHorizontalScrollIndicator).toBe(false);
	const content = listContent();
	expect(content).toMatchObject({ flexDirection: 'row', alignItems: 'flex-end', gap: 4, minWidth: '100%' });
	expect(content.borderBottomWidth ?? content.borderWidth).toBe(1);
});

test('underline (page content): 44 px tabs, the active one underlined in the foreground, 14 px label on its 20 px line', async () => {
	const fg = await resolved('border-foreground text-foreground');
	await render(<Bar />);
	const active = styleOf(tab(/Commandes/));
	const idle = styleOf(tab('Stock'));
	expect(active).toMatchObject({ height: 44, flexDirection: 'row', paddingInline: 12, gap: 8, borderBottomWidth: 2 });
	expect(active.borderBottomColor ?? active.borderColor).toBe(fg.borderBottomColor ?? fg.borderColor);
	expect(idle.borderBottomColor ?? idle.borderColor).toMatch(/^(transparent|#0000)$/);
	const label = styleOf(screen.getByText('Commandes'));
	expect(label).toMatchObject({ fontSize: 14, lineHeight: 20, color: fg.color });
	expect(String(label.fontWeight)).toBe('500');
	expect(styleOf(screen.getByText('Stock')).fontWeight).toBeUndefined();
	expect(styleOf(screen.getByText('Stock')).color).not.toBe(fg.color);
});

test('underline: the glyph gets 16 px and the label colour; the count is a 20 px pill with an 11.5 px figure', async () => {
	await render(<Bar />);
	expect(styleOf(screen.getByTestId('icon'))).toMatchObject({ width: 16, height: 16 });
	const count = screen.getByText('3');
	expect(styleOf(count)).toMatchObject({ fontSize: 11.5, fontVariant: ['tabular-nums'] });
	expect(styleOf(count.parent)).toMatchObject({ height: 20, minWidth: 20, borderRadius: expect.any(Number) });
});

test('segmented (drawer, modal, panel): a track, 40 px tabs, the active one raised on the background', async () => {
	const raised = await resolved('bg-background shadow-raised-control');
	const track = await resolved('bg-secondary');
	await render(<Bar variant="segmented" />);
	const content = listContent();
	expect(content).toMatchObject({ flexDirection: 'row', backgroundColor: track.backgroundColor, padding: 3, gap: 2 });
	const active = styleOf(tab(/Commandes/));
	expect(active).toMatchObject({
		height: 40,
		borderRadius: 9,
		backgroundColor: raised.backgroundColor,
		borderWidth: 1,
	});
	expect(JSON.stringify(active.boxShadow)).toBe(JSON.stringify(raised.boxShadow));
	expect(styleOf(tab('Stock')).backgroundColor).toBeUndefined();
	expect(styleOf(screen.getByText('Commandes'))).toMatchObject({ fontSize: 13, lineHeight: 20 });
	expect(String(styleOf(screen.getByText('Commandes')).fontWeight)).toBe('500');
	expect(styleOf(screen.getByTestId('icon'))).toMatchObject({ width: 15, height: 15 });
	expect(styleOf(screen.getByText('3'))).toMatchObject({ fontSize: 12 });
});

test('skeletons: the bar is a busy region; each tab bone box has the real tab height and the label bone its 20 px line', async () => {
	await render(<Bar />);
	const realTab = styleOf(tab('Stock'));
	await render(
		<Tabs.List.Skeleton label="Chargement…">
			<Tabs.Tab.Skeleton>
				<Tabs.Tab.Label.Skeleton width="w-20" />
				<Tabs.Count.Skeleton />
			</Tabs.Tab.Skeleton>
			<Tabs.Tab.Skeleton>
				<Tabs.Tab.Label.Skeleton />
			</Tabs.Tab.Skeleton>
		</Tabs.List.Skeleton>,
	);
	const region = screen.getByLabelText('Chargement…', { hidden: true });
	expect(region.props.accessibilityState).toMatchObject({ busy: true });
	expect(styleOf(region)).toMatchObject({ flexDirection: 'row', gap: 4 });
	const [first] = kids(region);
	expect(styleOf(first)).toMatchObject({
		height: realTab.height,
		paddingInline: realTab.paddingInline,
		gap: realTab.gap,
		borderBottomWidth: 2,
	});
	const [label, count] = kids(first);
	expect(styleOf(label)).toMatchObject({ height: 20 });
	expect(styleOf(count)).toMatchObject({ height: 20 });
});

test('segmented skeleton: same 40 px boxes in the track, the count a 12 px bar in its 16 px line', async () => {
	await render(<Bar variant="segmented" />);
	const realTab = styleOf(tab('Stock'));
	await render(
		<Tabs.List.Skeleton variant="segmented">
			<Tabs.Tab.Skeleton>
				<Tabs.Tab.Label.Skeleton />
				<Tabs.Count.Skeleton />
			</Tabs.Tab.Skeleton>
		</Tabs.List.Skeleton>,
	);
	const region = screen.getByLabelText('Loading…', { hidden: true });
	const [first] = kids(region);
	expect(styleOf(first)).toMatchObject({ height: realTab.height, borderRadius: 9, borderWidth: 1 });
	const count = kids(first)[1];
	expect(styleOf(count).height).toBe(16);
});

test('no defaultValue: the first enabled tab is selected (as Base UI on the web); a missing or disabled default falls back to it; an explicit disabled default is kept', async () => {
	const bar = (props: { defaultValue?: string }) => (
		<Tabs {...props}>
			<Tabs.List>
				<Tabs.Tab value="off" disabled>
					Off
				</Tabs.Tab>
				<Tabs.Tab value="a">A</Tabs.Tab>
				<Tabs.Tab value="b">B</Tabs.Tab>
			</Tabs.List>
			<Tabs.Panel value="a">
				<Text>Panel A</Text>
			</Tabs.Panel>
		</Tabs>
	);
	await render(bar({}));
	expect(tab('A').props.accessibilityState).toMatchObject({ selected: true });
	expect(screen.getByText('Panel A')).toBeTruthy();
	await render(bar({ defaultValue: 'gone' }));
	expect(tab('A').props.accessibilityState).toMatchObject({ selected: true });
	await render(bar({ defaultValue: 'off' }));
	expect(tab('Off').props.accessibilityState).toMatchObject({ selected: true });
	await fireEvent.press(tab('B'));
	expect(tab('B').props.accessibilityState).toMatchObject({ selected: true });
	// Controlled: the parent's value is kept, even with no such tab.
	await render(
		<Tabs value="gone">
			<Tabs.List>
				<Tabs.Tab value="a">A</Tabs.Tab>
			</Tabs.List>
		</Tabs>,
	);
	expect(tab('A').props.accessibilityState).toMatchObject({ selected: false });
});

test('only a leading glyph (no children) gets the icon classes; a translation element is label text inside the Text', async () => {
	const Trans = ({ children }: { children: string }) => <>{children}</>;
	await render(
		<Tabs defaultValue="a">
			<Tabs.List>
				<Tabs.Tab value="a">
					<Trans>Commandes</Trans>
					<Tabs.Count>2</Tabs.Count>
				</Tabs.Tab>
				<Tabs.Tab value="b">
					<View testID="glyph" />
					<Trans>Stock</Trans>
				</Tabs.Tab>
			</Tabs.List>
		</Tabs>,
	);
	const label = screen.getByText('Commandes');
	expect(styleOf(label)).toMatchObject({ fontSize: 14, lineHeight: 20 });
	expect(styleOf(label).width).toBeUndefined();
	expect(styleOf(screen.getByTestId('glyph'))).toMatchObject({ width: 16, height: 16 });
	expect(styleOf(screen.getByText('Stock'))).toMatchObject({ fontSize: 14 });
});

test('the active tab is brought into view: jumped to on first layout, slid to on a change, nothing when already visible', async () => {
	// The preset's ScrollView mock shares one `scrollTo` jest.fn on its prototype (behind react-native-css' wrapper).
	const actual = jest.requireActual<{ ScrollView: { prototype: { scrollTo: jest.Mock } } }>('react-native');
	const { scrollTo } = actual.ScrollView.prototype;
	scrollTo.mockClear();
	{
		await render(
			<Tabs defaultValue="c">
				<Tabs.List>
					<Tabs.Tab value="a">A</Tabs.Tab>
					<Tabs.Tab value="b">B</Tabs.Tab>
					<Tabs.Tab value="c">C</Tabs.Tab>
				</Tabs.List>
			</Tabs>,
		);
		const layout = async (node: unknown, x: number, width: number) =>
			fireEvent(node as never, 'layout', { nativeEvent: { layout: { x, y: 0, width, height: 44 } } });
		await layout(tab('A'), 0, 80);
		await layout(tab('B'), 84, 80);
		await layout(tab('C'), 168, 80);
		await layout(tablist(), 0, 200);
		expect(scrollTo).toHaveBeenLastCalledWith({ x: 48, animated: false }); // 168 + 80 - 200
		await fireEvent(tablist() as never, 'scroll', { nativeEvent: { contentOffset: { x: 48, y: 0 } } });
		scrollTo.mockClear();
		await fireEvent.press(tab('B')); // 84..164 is inside 48..248
		expect(scrollTo).not.toHaveBeenCalled();
		await fireEvent.press(tab('A'));
		expect(scrollTo).toHaveBeenLastCalledWith({ x: 0, animated: true });
	}
});

test('a tablet width keeps the phone heights (no md: 36 / 30 px tabs under the touch target)', async () => {
	const phone = Dimensions.get('window');
	Dimensions.set({ window: { ...phone, width: 1024 }, screen: { ...phone, width: 1024 } });
	try {
		await render(<View testID="probe" className="md:h-9" />);
		expect(styleOf(screen.getByTestId('probe')).height).toBe(36); // the md: query applies at this width
		await render(<Bar />);
		expect(styleOf(tab('Stock')).height).toBe(44);
		await render(<Bar variant="segmented" />);
		expect(styleOf(tab('Stock')).height).toBe(40);
	} finally {
		Dimensions.set({ window: phone, screen: phone });
	}
});
