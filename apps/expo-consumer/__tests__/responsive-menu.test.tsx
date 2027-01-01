import { readFileSync } from 'node:fs';

import { BoneRegion } from '@radandevist/radan-ui/bone-region';
import { Button } from '@radandevist/radan-ui/button';
import { ResponsiveMenu } from '@radandevist/radan-ui/responsive-menu';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { useState } from 'react';
import { AccessibilityInfo, View } from 'react-native';
import { registerCSS } from 'react-native-css/jest';
import { colorScheme } from 'react-native-css/native';

const css = readFileSync('node_modules/.cache/tailwind-out.css', 'utf8');
beforeEach(() => {
	registerCSS(css, { inlineVariables: false, inlineRem: 16 });
});

type Host = { type: unknown; props: Record<string, unknown>; children: (Host | string)[]; parent: Host | null };
const flat = (style: unknown) => Object.assign({}, ...[style].flat(Infinity).filter(Boolean));
const styleOf = (node: unknown) => flat((node as Host).props.style);
const kids = (node: unknown) => (node as Host).children.filter((child): child is Host => typeof child !== 'string');
const resolved = async (className: string) => {
	await render(<View testID="ref" className={className} />);
	return styleOf(screen.getByTestId('ref'));
};

beforeAll(() => {
	jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false);
	jest.spyOn(AccessibilityInfo, 'addEventListener').mockImplementation(() => ({ remove: () => undefined }));
});

const Menu = ({ onChange, allowCurrent }: { onChange?: (value: string) => void; allowCurrent?: boolean }) => {
	const [value, setValue] = useState('week');
	return (
		<ResponsiveMenu
			value={value}
			allowCurrent={allowCurrent}
			onChange={(next) => {
				setValue(next);
				onChange?.(next);
			}}
		>
			<ResponsiveMenu.Trigger>Period</ResponsiveMenu.Trigger>
			<ResponsiveMenu.Content title="Period">
				<ResponsiveMenu.Title />
				<ResponsiveMenu.Subtitle>What the totals cover</ResponsiveMenu.Subtitle>
				<ResponsiveMenu.Heading>Dropdown only</ResponsiveMenu.Heading>
				<ResponsiveMenu.Option value="day">
					<ResponsiveMenu.Option.Icon>
						<View testID="glyph" />
					</ResponsiveMenu.Option.Icon>
					<ResponsiveMenu.Option.Label>Today</ResponsiveMenu.Option.Label>
					<ResponsiveMenu.Option.Meta>12</ResponsiveMenu.Option.Meta>
				</ResponsiveMenu.Option>
				<ResponsiveMenu.Option value="week">
					<ResponsiveMenu.Option.Label>This week</ResponsiveMenu.Option.Label>
					<ResponsiveMenu.Option.Meta>84</ResponsiveMenu.Option.Meta>
				</ResponsiveMenu.Option>
				<ResponsiveMenu.Separator />
				<ResponsiveMenu.Option value="year" disabled>
					<ResponsiveMenu.Option.Label>This year</ResponsiveMenu.Option.Label>
				</ResponsiveMenu.Option>
			</ResponsiveMenu.Content>
		</ResponsiveMenu>
	);
};

const open = async () => fireEvent.press(screen.getByRole('button', { name: 'Period' }));
const option = (name: string) => screen.getByRole('menuitem', { name: new RegExp(name) });

test('native is always the sheet: the trigger opens it, the options in a menu named by `title`, the title a heading; Heading draws nothing', async () => {
	await render(<Menu />);
	expect(screen.queryByRole('menuitem')).toBeNull();
	await open();
	// The options' container carries the menu role and name (a container, not one accessible node: its items stay reachable).
	expect(option('Today').parent?.props).toMatchObject({ accessibilityRole: 'menu', accessibilityLabel: 'Period' });
	expect(screen.getByRole('header', { name: 'Period' })).toBeTruthy();
	expect(screen.getByText('What the totals cover')).toBeTruthy();
	expect(screen.queryByText('Dropdown only')).toBeNull();
});

test('options are menuitems with their selected and disabled state', async () => {
	await render(<Menu />);
	await open();
	expect(option('Today').props.accessibilityState).toMatchObject({ selected: false, disabled: false });
	expect(option('This week').props.accessibilityState).toMatchObject({ selected: true });
	expect(option('This year').props.accessibilityState).toMatchObject({ disabled: true });
});

test('picking: onChange gets the value and the sheet closes; the chosen one only closes; a disabled one does nothing', async () => {
	const onChange = jest.fn();
	await render(<Menu onChange={onChange} />);
	await open();
	await fireEvent.press(option('This week'));
	expect(onChange).not.toHaveBeenCalled();
	await open();
	await fireEvent.press(option('This year'));
	expect(onChange).not.toHaveBeenCalled();
	await fireEvent.press(option('Today'));
	expect(onChange).toHaveBeenCalledWith('day');
});

test('allowCurrent: picking the chosen option still calls onChange', async () => {
	const onChange = jest.fn();
	await render(<Menu onChange={onChange} allowCurrent />);
	await open();
	await fireEvent.press(option('This week'));
	expect(onChange).toHaveBeenCalledWith('week');
});

test('the row: 52 px, 16 px sides, 14 px gap, a row; the chosen one ringed 2 px in the primary colour and checked; disabled at 40 %', async () => {
	const primary = (await resolved('bg-primary')).backgroundColor;
	await render(<Menu />);
	await open();
	expect(styleOf(option('Today'))).toMatchObject({ height: 52, paddingInline: 16, gap: 14, flexDirection: 'row' });
	expect(styleOf(option('Today')).boxShadow).toBeUndefined();
	const ring = styleOf(option('This week')).boxShadow as { inset: boolean; spreadDistance: number; color: string }[];
	expect(ring[0]).toMatchObject({ inset: true, spreadDistance: 2, color: primary });
	// The check: the last part of the chosen row only, an 18 px slot hidden from the screen reader.
	const check = kids(option('This week')).at(-1);
	expect(styleOf(check)).toMatchObject({ width: 18, height: 18 });
	expect(check?.props.accessibilityElementsHidden).toBe(true);
	expect(kids(option('Today')).length).toBe(3);
	expect(styleOf(option('This year')).opacity).toBe(0.4);
});

test('label 15 px on a 20 px line, one line (it truncates); meta 13 px muted and never shrinks; the icon 20 px, its glyph muted at full size', async () => {
	const muted = (await resolved('text-muted-foreground')).color;
	await render(<Menu />);
	await open();
	const label = screen.getByText('Today');
	expect(label.props.numberOfLines).toBe(1);
	expect(styleOf(label)).toMatchObject({ fontSize: 15, lineHeight: 20, flexGrow: 1, minWidth: 0 });
	const meta = screen.getByText('12');
	expect(styleOf(meta)).toMatchObject({ fontSize: 13, flexShrink: 0, paddingLeft: 12, color: muted });
	const glyph = screen.getByTestId('glyph', { includeHiddenElements: true });
	expect(styleOf(glyph.parent)).toMatchObject({ width: 20, height: 20 });
	expect(styleOf(glyph)).toMatchObject({ width: '100%', height: '100%', color: muted });
});

test('the separator: a 1 px hairline 16 px in from the sides, hidden from the screen reader', async () => {
	await render(<Menu />);
	await open();
	const sep = kids(option('This week').parent).find((node) => styleOf(node).height === 1);
	expect(styleOf(sep)).toMatchObject({ height: 1, marginInline: 16 });
	expect(sep?.props.accessibilityElementsHidden).toBe(true);
});

test('skeleton: the real row frame (52 px, sides, gap), the icon 20 px, the label bone in its 20 px line box, the meta 12 px from it', async () => {
	await render(<Menu />);
	await open();
	const { backgroundColor: _pressed, ...frame } = styleOf(option('Today'));
	const labelLine = styleOf(screen.getByText('Today')).lineHeight;
	await render(
		<BoneRegion label="Chargement…">
			<ResponsiveMenu.Option.Skeleton>
				<ResponsiveMenu.Option.Icon.Skeleton />
				<ResponsiveMenu.Option.Label.Skeleton width="w-24" />
				<ResponsiveMenu.Option.Meta.Skeleton width="w-8" />
			</ResponsiveMenu.Option.Skeleton>
		</BoneRegion>,
	);
	const region = screen.getByLabelText('Chargement…', { hidden: true });
	expect(region.props.accessibilityState).toMatchObject({ busy: true });
	const [row] = kids(region);
	expect(styleOf(row)).toMatchObject(frame);
	const [icon, label, meta] = kids(row);
	expect(styleOf(icon)).toMatchObject({ width: 20, height: 20 });
	expect(styleOf(label)).toMatchObject({ flexGrow: 1, minWidth: 0 });
	expect(styleOf(kids(label)[0]).height).toBe(labelLine);
	expect(styleOf(meta)).toMatchObject({ flexShrink: 0, paddingLeft: 12 });
	expect(styleOf(kids(meta)[0]).height).toBe(20);
	expect(styleOf(kids(kids(meta)[0])[0]).width).toBe(32);
});

test('the check is drawn in the foreground colour, the primary in dark (the web: text-foreground dark:text-primary)', async () => {
	const foreground = (await resolved('border-foreground')).borderColor;
	const stroke = () => kids(kids(option('This week')).at(-1))[0];
	await render(<Menu />);
	await open();
	expect(styleOf(stroke())).toMatchObject({ borderColor: foreground, transform: [{ rotateZ: '45deg' }] });
	// `dark:` follows the app's colour scheme (the system, or NativeWind's colorScheme.set), as every native `dark:`.
	colorScheme.set('dark');
	try {
		const darkPrimary = (await resolved('border-primary')).borderColor;
		await render(<Menu />);
		await open();
		expect(styleOf(stroke()).borderColor).toBe(darkPrimary);
		expect(darkPrimary).not.toBe(foreground);
	} finally {
		colorScheme.set('light');
	}
});

test('the title and the subtitle sit above the menu container, not inside it (they are not menu items)', async () => {
	await render(<Menu />);
	await open();
	const menu = option('Today').parent;
	const inMenu = (node: Host | null): boolean => (node ? node === (menu as unknown) || inMenu(node.parent) : false);
	const titleNode = screen.getByRole('header', { name: 'Period' }) as unknown as Host;
	expect(inMenu(titleNode)).toBe(false);
	expect(inMenu(screen.getByText('What the totals cover') as unknown as Host)).toBe(false);
	expect(inMenu(option('Today') as unknown as Host)).toBe(true);
});

// Review round 5: the menu's title and subtitle go in the sheet's `Header`, out of the scroll view (the fixed top drag zone).
test('the title and the subtitle sit outside the scroll view (the sheet header); the options scroll', async () => {
	await render(<Menu />);
	await open();
	const inScroll = (node: Host | null | undefined): boolean =>
		node ? Boolean(node.props.onScroll) || inScroll(node.parent) : false;
	expect(inScroll(screen.getByRole('header', { name: 'Period' }) as unknown as Host)).toBe(false);
	expect(inScroll(screen.getByText('What the totals cover') as unknown as Host)).toBe(false);
	expect(inScroll(option('Today') as unknown as Host)).toBe(true);
});

test('Trigger `render={<Button />}` with children: the Button shows "Trier", keeps its own press and opens the menu', async () => {
	const own = jest.fn();
	const Sorted = () => {
		const [value, setValue] = useState('a');
		return (
			<ResponsiveMenu value={value} onChange={setValue}>
				<ResponsiveMenu.Trigger render={<Button onPress={own} />}>Trier</ResponsiveMenu.Trigger>
				<ResponsiveMenu.Content title="Tri">
					<ResponsiveMenu.Option value="a">
						<ResponsiveMenu.Option.Label>A</ResponsiveMenu.Option.Label>
					</ResponsiveMenu.Option>
				</ResponsiveMenu.Content>
			</ResponsiveMenu>
		);
	};
	await render(<Sorted />);
	await fireEvent.press(screen.getByRole('button', { name: 'Trier' }));
	expect(own).toHaveBeenCalledTimes(1);
	expect(option('A')).toBeTruthy();
});

const Actions = ({ onSelect }: { onSelect: () => void }) => (
	<ResponsiveMenu>
		<ResponsiveMenu.Trigger>Actions</ResponsiveMenu.Trigger>
		<ResponsiveMenu.Content title="Actions">
			<ResponsiveMenu.Title />
			<ResponsiveMenu.Group>
				<ResponsiveMenu.Heading>Export list</ResponsiveMenu.Heading>
				<ResponsiveMenu.Item onSelect={onSelect} testID="item-csv">
					<ResponsiveMenu.Item.Icon>
						<View testID="item-glyph" />
					</ResponsiveMenu.Item.Icon>
					<ResponsiveMenu.Item.Label>CSV</ResponsiveMenu.Item.Label>
					<ResponsiveMenu.Item.Description>Semicolon</ResponsiveMenu.Item.Description>
					<ResponsiveMenu.Item.Meta>Ctrl S</ResponsiveMenu.Item.Meta>
				</ResponsiveMenu.Item>
				<ResponsiveMenu.Item disabled onSelect={onSelect}>
					<ResponsiveMenu.Item.Label>PDF</ResponsiveMenu.Item.Label>
					<ResponsiveMenu.Item.Description>Owner only</ResponsiveMenu.Item.Description>
				</ResponsiveMenu.Item>
			</ResponsiveMenu.Group>
		</ResponsiveMenu.Content>
	</ResponsiveMenu>
);

test('Item: the description is 12 px on a 16 px line, the group heading is drawn, a press runs onSelect once after the sheet leaves, a disabled one does nothing', async () => {
	jest.useFakeTimers();
	const onSelect = jest.fn();
	await render(<Actions onSelect={onSelect} />);
	await fireEvent.press(screen.getByRole('button', { name: 'Actions' }));
	// Without a px line height, `leading-4` would be 4 × 12 px.
	expect(styleOf(screen.getByText('Semicolon'))).toMatchObject({ fontSize: 12, lineHeight: 16 });
	expect(screen.getByRole('header', { name: 'Export list' })).toBeTruthy();
	await fireEvent.press(screen.getByRole('menuitem', { name: /PDF/ }));
	await jest.advanceTimersByTimeAsync(500);
	expect(onSelect).not.toHaveBeenCalled();
	const csv = screen.getByTestId('item-csv');
	await fireEvent.press(csv);
	await fireEvent.press(csv);
	await jest.advanceTimersByTimeAsync(500);
	expect(onSelect).toHaveBeenCalledTimes(1);
	jest.useRealTimers();
});

test('Item: a reopened sheet that is dismissed never runs the older action, and an unmount on the press still runs it once', async () => {
	jest.useFakeTimers();
	const onSelect = jest.fn();
	const view = await render(<Actions onSelect={onSelect} />);
	await fireEvent.press(screen.getByRole('button', { name: 'Actions' }));
	await fireEvent.press(screen.getByTestId('item-csv'));
	expect(onSelect).not.toHaveBeenCalled();
	await jest.advanceTimersByTimeAsync(500);
	expect(onSelect).toHaveBeenCalledTimes(1);
	// Reopen, dismiss by the backdrop: nothing older runs.
	await fireEvent.press(screen.getByRole('button', { name: 'Actions' }));
	await fireEvent.press(screen.getByRole('button', { name: 'Close', includeHiddenElements: true }));
	await jest.advanceTimersByTimeAsync(1000);
	expect(onSelect).toHaveBeenCalledTimes(1);
	// Press, then the whole menu goes away at once: the action still runs, once.
	await fireEvent.press(screen.getByRole('button', { name: 'Actions' }));
	await fireEvent.press(screen.getByTestId('item-csv'));
	await view.unmount();
	await jest.advanceTimersByTimeAsync(1000);
	expect(onSelect).toHaveBeenCalledTimes(2);
	jest.useRealTimers();
});

test('Item: a touch that began while the sheet rose (the second tap of a double tap) is ignored, a later one counts', async () => {
	jest.useFakeTimers();
	const onSelect = jest.fn();
	await render(<Actions onSelect={onSelect} />);
	await fireEvent.press(screen.getByRole('button', { name: 'Actions' }));
	const csv = screen.getByTestId('item-csv');
	// The touch starts 100 ms after the opening, inside the rise.
	await jest.advanceTimersByTimeAsync(100);
	// Still drawn: the exit has not played out.
	expect(screen.queryByTestId('item-csv')).not.toBeNull();
	await fireEvent(csv, 'pressIn');
	await fireEvent.press(csv);
	await jest.advanceTimersByTimeAsync(1000);
	expect(onSelect).not.toHaveBeenCalled();
	// One that starts once the sheet stands still.
	await fireEvent(csv, 'pressIn');
	await fireEvent.press(csv);
	await jest.advanceTimersByTimeAsync(1000);
	expect(onSelect).toHaveBeenCalledTimes(1);
	jest.useRealTimers();
});

const Boxes = ({
	onChecked,
	onLanguage,
}: {
	onChecked: (next: boolean) => void;
	onLanguage: (next: string) => void;
}) => (
	<ResponsiveMenu>
		<ResponsiveMenu.Trigger>Filters</ResponsiveMenu.Trigger>
		<ResponsiveMenu.Content title="Filters">
			<ResponsiveMenu.Title />
			<ResponsiveMenu.CheckboxItem checked={false} onCheckedChange={onChecked} testID="box-sent">
				<ResponsiveMenu.Item.Label>Sent</ResponsiveMenu.Item.Label>
			</ResponsiveMenu.CheckboxItem>
			<ResponsiveMenu.CheckboxItem checked onCheckedChange={onChecked} testID="box-paid">
				<ResponsiveMenu.Item.Label>Paid</ResponsiveMenu.Item.Label>
			</ResponsiveMenu.CheckboxItem>
			<ResponsiveMenu.CheckboxItem checked={false} onCheckedChange={onChecked} disabled testID="box-locked">
				<ResponsiveMenu.Item.Label>Archived</ResponsiveMenu.Item.Label>
				<ResponsiveMenu.Item.Description>Owner only</ResponsiveMenu.Item.Description>
			</ResponsiveMenu.CheckboxItem>
			<ResponsiveMenu.RadioGroup value="fr" onValueChange={onLanguage} aria-label="Language">
				<ResponsiveMenu.Option value="fr">
					<ResponsiveMenu.Option.Label>Francais</ResponsiveMenu.Option.Label>
				</ResponsiveMenu.Option>
				<ResponsiveMenu.Option value="en">
					<ResponsiveMenu.Option.Label>English</ResponsiveMenu.Option.Label>
				</ResponsiveMenu.Option>
			</ResponsiveMenu.RadioGroup>
		</ResponsiveMenu.Content>
	</ResponsiveMenu>
);

test('CheckboxItem: read as a checkbox with its state, a press calls onCheckedChange with the opposite and the sheet stays open, a disabled one does nothing', async () => {
	jest.useFakeTimers();
	const onChecked = jest.fn();
	await render(<Boxes onChecked={onChecked} onLanguage={jest.fn()} />);
	await fireEvent.press(screen.getByRole('button', { name: 'Filters' }));
	expect(screen.getByTestId('box-sent').props.accessibilityState).toMatchObject({ checked: false, disabled: false });
	expect(screen.getByTestId('box-paid').props.accessibilityState).toMatchObject({ checked: true });
	expect(screen.getByRole('checkbox', { name: /Sent/ })).toBeTruthy();
	await fireEvent.press(screen.getByTestId('box-sent'));
	await fireEvent.press(screen.getByTestId('box-paid'));
	await fireEvent.press(screen.getByTestId('box-locked'));
	await jest.advanceTimersByTimeAsync(600);
	expect(onChecked.mock.calls).toEqual([[true], [false]]);
	// Still open.
	expect(screen.getByTestId('box-sent')).toBeTruthy();
	jest.useRealTimers();
});

test('CheckboxItem and Option: a touch that began while the sheet rose is ignored', async () => {
	jest.useFakeTimers();
	const onChecked = jest.fn();
	const onLanguage = jest.fn();
	await render(<Boxes onChecked={onChecked} onLanguage={onLanguage} />);
	await fireEvent.press(screen.getByRole('button', { name: 'Filters' }));
	await jest.advanceTimersByTimeAsync(100);
	await fireEvent(screen.getByTestId('box-sent'), 'pressIn');
	await fireEvent.press(screen.getByTestId('box-sent'));
	await fireEvent(screen.getByRole('radio', { name: /English/ }), 'pressIn');
	await fireEvent.press(screen.getByRole('radio', { name: /English/ }));
	expect(onChecked).not.toHaveBeenCalled();
	expect(onLanguage).not.toHaveBeenCalled();
	await jest.advanceTimersByTimeAsync(500);
	await fireEvent(screen.getByTestId('box-sent'), 'pressIn');
	await fireEvent.press(screen.getByTestId('box-sent'));
	expect(onChecked).toHaveBeenCalledTimes(1);
	jest.useRealTimers();
});

test('RadioGroup: options are radios checked by value, a press on another changes it once', async () => {
	jest.useFakeTimers();
	const onLanguage = jest.fn();
	await render(<Boxes onChecked={jest.fn()} onLanguage={onLanguage} />);
	await fireEvent.press(screen.getByRole('button', { name: 'Filters' }));
	expect(screen.getByRole('radio', { name: /Francais/ }).props.accessibilityState).toMatchObject({ checked: true });
	expect(screen.getByRole('radio', { name: /English/ }).props.accessibilityState).toMatchObject({ checked: false });
	await fireEvent.press(screen.getByRole('radio', { name: /English/ }));
	expect(onLanguage.mock.calls).toEqual([['en']]);
	jest.useRealTimers();
});

test('Item: a touch on a row while the sheet leaves (the rows slide) runs nothing', async () => {
	jest.useFakeTimers();
	const onSelect = jest.fn();
	await render(<Actions onSelect={onSelect} />);
	await fireEvent.press(screen.getByRole('button', { name: 'Actions' }));
	await jest.advanceTimersByTimeAsync(600);
	// The sheet has been laid out, so closing it plays the exit (without a layout it goes at once): the row stays under
	// the finger while the sheet leaves.
	const csv = screen.getByTestId('item-csv');
	await fireEvent(csv, 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 300 } } });
	await fireEvent.press(screen.getByRole('button', { name: 'Close', includeHiddenElements: true }));
	await fireEvent(csv, 'pressIn');
	await fireEvent.press(csv);
	await jest.advanceTimersByTimeAsync(1000);
	expect(onSelect).not.toHaveBeenCalled();
	jest.useRealTimers();
});

test('CheckboxItem and Option of a RadioGroup: a touch while the sheet leaves changes nothing', async () => {
	jest.useFakeTimers();
	const onChecked = jest.fn();
	const onLanguage = jest.fn();
	await render(<Boxes onChecked={onChecked} onLanguage={onLanguage} />);
	await fireEvent.press(screen.getByRole('button', { name: 'Filters' }));
	await jest.advanceTimersByTimeAsync(600);
	// Rows held before the backdrop closes the sheet; laid out, so the exit plays and they stay drawn under the finger.
	const box = screen.getByTestId('box-sent');
	const english = screen.getByRole('radio', { name: /English/ });
	await fireEvent(box, 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 300 } } });
	await fireEvent.press(screen.getByRole('button', { name: 'Close', includeHiddenElements: true }));
	expect(screen.queryByTestId('box-sent')).not.toBeNull();
	await fireEvent(box, 'pressIn');
	await fireEvent.press(box);
	await fireEvent(english, 'pressIn');
	await fireEvent.press(english);
	await jest.advanceTimersByTimeAsync(1000);
	expect(onChecked).not.toHaveBeenCalled();
	expect(onLanguage).not.toHaveBeenCalled();
	jest.useRealTimers();
});
