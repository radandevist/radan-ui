import { readFileSync } from 'node:fs';

import { Disclosure } from '@radandevist/radan-ui/disclosure';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { useState } from 'react';
import { AccessibilityInfo, Animated, Text, View } from 'react-native';
import { registerCSS } from 'react-native-css/jest';

const css = readFileSync('node_modules/.cache/tailwind-out.css', 'utf8');
beforeEach(() => {
	registerCSS(css, { inlineVariables: false, inlineRem: 16 });
});

type Host = { type: unknown; props: Record<string, unknown>; children: (Host | string)[] };
const flat = (style: unknown) => Object.assign({}, ...[style].flat(Infinity).filter(Boolean));
const styleOf = (node: unknown) => flat((node as Host).props.style);
const kids = (node: unknown) => (node as Host).children.filter((child): child is Host => typeof child !== 'string');
// A reference View given token classes: what the library's class string must resolve to.
const resolved = async (className: string) => {
	await render(<View testID="ref" className={className} />);
	return styleOf(screen.getByTestId('ref'));
};

const Row = (props: { open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void }) => (
	<Disclosure {...props}>
		<Disclosure.Trigger>
			<Disclosure.Icon>
				<View testID="glyph" />
			</Disclosure.Icon>
			<Disclosure.Label>Captures</Disclosure.Label>
			<Disclosure.Meta>3 / 20</Disclosure.Meta>
		</Disclosure.Trigger>
		<Disclosure.Content>
			<Text>Body</Text>
		</Disclosure.Content>
	</Disclosure>
);

const trigger = () => screen.getByRole('button', { includeHiddenElements: true });
// The trigger's host children: the parts in order, then the chevron slot; in it, the turning (Animated) View.
const chevronTurn = () => kids(kids(trigger()).at(-1))[0];
const turn = () => (styleOf(chevronTurn()).transform as { rotate: string }[] | undefined)?.[0]?.rotate;

// The OS "reduce motion" setting, spied before any Disclosure mounts (one subscription per module registry).
let setReduced: (enabled: boolean) => void = () => undefined;
beforeAll(() => {
	jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false);
	jest.spyOn(AccessibilityInfo, 'addEventListener').mockImplementation((_event, handler) => {
		setReduced = handler as (enabled: boolean) => void;
		return { remove: () => undefined };
	});
});
const contentRoom = () => screen.getByText('Body', { includeHiddenElements: true }).parent?.parent;

test('uncontrolled: closed by default, a press opens then closes; expanded state, chevron and content follow; onOpenChange gets each state', async () => {
	const onOpenChange = jest.fn();
	await render(<Row onOpenChange={onOpenChange} />);
	expect(trigger().props.accessibilityState).toMatchObject({ expanded: false });
	expect(screen.queryByText('Body')).toBeNull(); // mounted, hidden from the screen reader
	expect(turn()).toBe('-45deg');
	await fireEvent.press(trigger());
	expect(trigger().props.accessibilityState).toMatchObject({ expanded: true });
	expect(screen.getByText('Body')).toBeTruthy();
	await fireEvent.press(trigger());
	expect(trigger().props.accessibilityState).toMatchObject({ expanded: false });
	expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
});

test('the chevron turns a quarter down over 240 ms on the native driver, and back on close', async () => {
	const timing = jest.spyOn(Animated, 'timing');
	await render(<Row />);
	expect(timing).not.toHaveBeenCalled(); // nothing moves on mount
	await fireEvent.press(trigger());
	expect(timing).toHaveBeenLastCalledWith(
		expect.anything(),
		expect.objectContaining({ toValue: 1, duration: 240, useNativeDriver: true }),
	);
	await fireEvent.press(trigger());
	expect(timing).toHaveBeenLastCalledWith(expect.anything(), expect.objectContaining({ toValue: 0 }));
	timing.mockRestore();
});

test('reduced motion: the chevron turns at once, no animation', async () => {
	await act(async () => setReduced(true));
	const timing = jest.spyOn(Animated, 'timing');
	try {
		await render(<Row />);
		await fireEvent.press(trigger());
		expect(timing).not.toHaveBeenCalled();
		expect(turn()).toBe('45deg');
	} finally {
		timing.mockRestore();
		await act(async () => setReduced(false));
	}
});

test('controlled: the row follows `open`, a press only asks', async () => {
	const onOpenChange = jest.fn();
	await render(<Row open={false} onOpenChange={onOpenChange} />);
	await fireEvent.press(trigger());
	expect(onOpenChange).toHaveBeenCalledWith(true);
	expect(trigger().props.accessibilityState).toMatchObject({ expanded: false });
	const Controlled = () => {
		const [open, setOpen] = useState(true);
		return <Row open={open} onOpenChange={setOpen} />;
	};
	await render(<Controlled />);
	expect(screen.getByText('Body')).toBeTruthy();
	await fireEvent.press(trigger());
	expect(screen.queryByText('Body')).toBeNull();
});

test('the trigger is one button that reads the label and the meta; the icon is hidden', async () => {
	await render(<Row defaultOpen />);
	expect(screen.getByRole('button', { name: /Captures/ })).toBeTruthy();
	const icon = screen.getByTestId('glyph', { includeHiddenElements: true }).parent;
	expect(icon?.props.accessibilityElementsHidden).toBe(true);
	expect(icon?.props.importantForAccessibility).toBe('no-hide-descendants');
});

test('the row: 44 px touch target (12 px padding + 20 px line), 14 px sides and gap; the label 15 px semibold on a 20 px line, one line', async () => {
	await render(<Row />);
	expect(styleOf(trigger())).toMatchObject({
		flexDirection: 'row',
		paddingBlock: 12,
		paddingInline: 14,
		gap: 14,
	});
	const label = screen.getByText('Captures', { includeHiddenElements: true });
	expect(label.props.numberOfLines).toBe(1);
	expect(styleOf(label)).toMatchObject({ fontSize: 15, lineHeight: 20 });
	expect(String(styleOf(label).fontWeight)).toBe('600');
});

test('the icon slot is 20 px and its glyph gets the full size and the muted colour (no CSS inheritance)', async () => {
	await render(<Row />);
	const glyph = screen.getByTestId('glyph', { includeHiddenElements: true });
	expect(styleOf(glyph.parent)).toMatchObject({ width: 20, height: 20 });
	const muted = await resolved('text-muted-foreground');
	await render(<Row />);
	expect(styleOf(screen.getByTestId('glyph', { includeHiddenElements: true }))).toMatchObject({
		width: '100%',
		height: '100%',
		color: muted.color,
	});
});

test('the meta: 13 px on the 20 px line, muted, cut first, 4 px from the chevron in a trigger and no margin in a heading', async () => {
	await render(<Row />);
	const text = screen.getByText('3 / 20', { includeHiddenElements: true });
	expect(text.props.numberOfLines).toBe(1);
	expect(styleOf(text)).toMatchObject({ fontSize: 13, lineHeight: 20 });
	expect(String(styleOf(text).fontWeight)).toBe('500');
	expect(styleOf(text.parent)).toMatchObject({ flexBasis: 0, overflow: 'hidden', marginRight: -10 });
	await render(
		<Disclosure>
			<Disclosure.Heading>
				<Disclosure.Label>Total</Disclosure.Label>
				<Disclosure.Meta>12 000 Ar</Disclosure.Meta>
			</Disclosure.Heading>
		</Disclosure>,
	);
	expect(styleOf(screen.getByText('12 000 Ar').parent).marginRight).toBeUndefined();
});

test('a warning meta: its icon slot speaks the tone in words, the glyph takes the warning colour, never cut', async () => {
	const warning = await resolved('text-status-warning');
	await render(
		<Disclosure>
			<Disclosure.Trigger>
				<Disclosure.Label>Poids</Disclosure.Label>
				<Disclosure.Meta tone="warning">
					<Disclosure.Meta.Icon label="Attention :">
						<View testID="alert" />
					</Disclosure.Meta.Icon>
					2 à vérifier
				</Disclosure.Meta>
			</Disclosure.Trigger>
		</Disclosure>,
	);
	const slot = screen.getByTestId('alert', { includeHiddenElements: true }).parent;
	expect(slot?.props.accessibilityLabel).toBe('Attention :');
	expect(styleOf(slot)).toMatchObject({ width: 16, height: 16 });
	expect(styleOf(screen.getByTestId('alert', { includeHiddenElements: true })).color).toBe(warning.color);
	const text = screen.getByText('2 à vérifier', { includeHiddenElements: true });
	expect(styleOf(text).color).toBe(warning.color);
	expect(styleOf(text.parent)).toMatchObject({ flexShrink: 0 });
});

test('a Heading: announced as a heading, no button, no chevron, the content always open', async () => {
	await render(
		<Disclosure open={false}>
			<Disclosure.Heading>
				<Disclosure.Label>Total</Disclosure.Label>
			</Disclosure.Heading>
			<Disclosure.Content>
				<Text>Always</Text>
			</Disclosure.Content>
		</Disclosure>,
	);
	expect(screen.getByRole('header')).toBeTruthy();
	expect(screen.queryByRole('button')).toBeNull();
	expect(screen.getByText('Always')).toBeTruthy();
});

test('the content: named by the label (Android), 14 px sides and bottom, no gap given back under its row', async () => {
	await render(<Row defaultOpen />);
	const content = screen.getByText('Body').parent;
	const label = screen.getByText('Captures');
	expect(content?.props.accessibilityLabelledBy).toBe(label.props.nativeID);
	expect(styleOf(content)).toMatchObject({ paddingInline: 14, paddingBottom: 14 });
	await render(<Row />);
	expect(Math.abs(styleOf(contentRoom()).marginTop)).toBeLessThan(0.1);
});

test('the group: a hairline between each two rows (fragments and lists included), none around', async () => {
	const border = await resolved('bg-border');
	await render(
		<Disclosure.Group>
			<Row />
			<>
				{['a', 'b'].map((key) => (
					<Row key={key} />
				))}
			</>
		</Disclosure.Group>,
	);
	const rows = screen.getAllByRole('button', { includeHiddenElements: true });
	expect(rows).toHaveLength(3);
	const group = rows[0]?.parent?.parent;
	const lines = kids(group).filter((child) => styleOf(child).height === 1);
	expect(lines).toHaveLength(2);
	expect(styleOf(lines[0])).toMatchObject({ height: 1, backgroundColor: border.backgroundColor });
	expect(styleOf(kids(group)[0]).height).not.toBe(1);
	expect(styleOf(kids(group).at(-1)).height).not.toBe(1);
});

test('the group: two fragments with the same keys keep their own rows, and a removed row goes', async () => {
	const error = jest.spyOn(console, 'error').mockImplementation(() => undefined);
	const list = (prefix: string, ids: string[]) =>
		ids.map((id) => (
			<Disclosure key={id}>
				<Disclosure.Trigger>
					<Disclosure.Label>{`${prefix}${id}`}</Disclosure.Label>
				</Disclosure.Trigger>
			</Disclosure>
		));
	const group = (a: string[], b: string[]) => (
		<Disclosure.Group>
			<>{list('a', a)}</>
			<>{list('b', b)}</>
		</Disclosure.Group>
	);
	await render(group(['1', '2'], ['1', '2']));
	expect(screen.getAllByRole('button', { includeHiddenElements: true })).toHaveLength(4);
	await screen.rerender(group([], ['2']));
	expect(screen.queryByText('a1', { includeHiddenElements: true })).toBeNull();
	expect(screen.queryByText('a2', { includeHiddenElements: true })).toBeNull();
	expect(screen.queryByText('b1', { includeHiddenElements: true })).toBeNull();
	expect(screen.getByText('b2', { includeHiddenElements: true })).toBeTruthy();
	expect(error).not.toHaveBeenCalled();
	error.mockRestore();
});

const skeletonRow = (
	<Disclosure.Skeleton>
		<Disclosure.Icon.Skeleton />
		<Disclosure.Label.Skeleton width="w-24" />
		<Disclosure.Meta.Skeleton width="w-12" />
	</Disclosure.Skeleton>
);

test('the skeleton row has the real row frame, one bone per part at the real sizes; the group is a busy region with the hairlines', async () => {
	await render(<Row />);
	const real = styleOf(trigger());
	const realLabel = styleOf(screen.getByText('Captures', { includeHiddenElements: true }));
	const realMeta = styleOf(screen.getByText('3 / 20', { includeHiddenElements: true }).parent);
	await render(
		<Disclosure.Group.Skeleton label="Chargement…">
			{skeletonRow}
			{skeletonRow}
		</Disclosure.Group.Skeleton>,
	);
	const region = screen.getByLabelText('Chargement…', { hidden: true });
	expect(region.props.accessibilityState).toMatchObject({ busy: true });
	const [first, line, second] = kids(region);
	expect(styleOf(line)).toMatchObject({ height: 1 });
	expect(styleOf(second)).toEqual(styleOf(first));
	// Same frame as the trigger: padding, gap, radius (the trigger's press feedback is not part of it).
	const { backgroundColor: _pressed, ...frame } = real;
	expect(styleOf(first)).toMatchObject(frame);
	const [icon, label, meta, chevron] = kids(first);
	expect(styleOf(icon)).toMatchObject({ width: 20, height: 20 });
	// The label bone's line box is the label's 20 px line; the meta's frame is the real meta's (20 px line, 4 px from the chevron).
	expect(styleOf(label).height).toBe(realLabel.lineHeight);
	expect(styleOf(meta)).toMatchObject({ marginRight: realMeta.marginRight, flexBasis: 0 });
	expect(styleOf(kids(meta)[0]).height).toBe(20);
	expect(styleOf(chevron)).toMatchObject({ width: 16, height: 16 });
	expect(kids(chevron)[0]?.props.accessibilityElementsHidden).toBe(true);
});

// The row View carried the web's `text-[15px] leading-5`; on native `leading-5` reaches every Text below as
// `--tw-leading` (× the font size). An app's own `text-xs` Text in a row keeps its normal 16 px line.
test("an app's text-xs Text inside a row gets its normal 16 px line (no type leaks from the row)", async () => {
	await render(
		<>
			<Disclosure>
				<Disclosure.Heading>
					<Disclosure.Label>Heading</Disclosure.Label>
					<Text className="text-xs">in heading</Text>
				</Disclosure.Heading>
			</Disclosure>
			<Row />
		</>,
	);
	expect(styleOf(screen.getByText('in heading'))).toMatchObject({ fontSize: 12, lineHeight: 16 });
	expect(styleOf(trigger())).not.toHaveProperty('lineHeight');
});
