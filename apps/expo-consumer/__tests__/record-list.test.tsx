import { readFileSync } from 'node:fs';

import { RecordList } from '@radandevist/radan-ui/record-list';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Pressable, Text, View } from 'react-native';
import { registerCSS } from 'react-native-css/jest';

const css = readFileSync('node_modules/.cache/tailwind-out.css', 'utf8');
beforeEach(() => {
	registerCSS(css, { inlineVariables: false, inlineRem: 16 });
});

const flat = (style: unknown) => Object.assign({}, ...[style].flat(Infinity).filter(Boolean));
type Node = { props: Record<string, unknown>; children: unknown[]; type: unknown };
const style = (node: unknown) => flat((node as Node).props.style);

const long = 'A very long title that does not fit on one line of a phone, so it is cut with an ellipsis';
const row = (props: { onPress?: () => void; accessibilityLabel?: string; title?: string } = {}) => (
	<RecordList>
		<RecordList.Item onPress={props.onPress} accessibilityLabel={props.accessibilityLabel}>
			<RecordList.Title>{props.title ?? 'V-118 · Dancing cactus'}</RecordList.Title>
			<RecordList.Status>
				<Text>Paid</Text>
			</RecordList.Status>
			<RecordList.Details>Hery · 25 000 Ar · 14/12</RecordList.Details>
		</RecordList.Item>
	</RecordList>
);

test('onPress: the whole row is one button, pressed once per press, named by its text', async () => {
	const onPress = jest.fn();
	await render(row({ onPress }));
	const button = screen.getByRole('button', { name: /Dancing cactus/ });
	expect(screen.getAllByRole('button')).toHaveLength(1);
	await fireEvent.press(screen.getByText('Paid'));
	expect(onPress).toHaveBeenCalledTimes(1);
	expect(button).toBeTruthy();
});

test('accessibilityLabel names a pressable row', async () => {
	await render(row({ onPress: () => {}, accessibilityLabel: 'Open sale V-118' }));
	expect(screen.getByRole('button', { name: 'Open sale V-118' })).toBeTruthy();
});

test('a static row is no button', async () => {
	await render(row());
	expect(screen.queryAllByRole('button')).toHaveLength(0);
});

test('the row: a wrapping flex row, 14 px sides, 12 px above and below, at least 44 px', async () => {
	await render(row({ onPress: () => {} }));
	expect(style(screen.getByRole('button'))).toMatchObject({
		flexDirection: 'row',
		flexWrap: 'wrap',
		alignItems: 'center',
		minHeight: 44,
		paddingInline: 14,
		paddingBlock: 12,
	});
});

test('the title: 15 px semibold on a 20 px line, one line, taking the room; the status never shrinks', async () => {
	await render(row({ title: long }));
	const title = screen.getByText(long);
	expect(title.props.numberOfLines).toBe(1);
	expect(style(title)).toMatchObject({ fontSize: 15, lineHeight: 20, fontWeight: 600, flexGrow: 1, minWidth: 128 });
	const status = screen.getByText('Paid').parent as unknown as Node;
	expect(style(status)).toMatchObject({ flexShrink: 0 });
});

test('a status given as plain text renders, like on the web', async () => {
	await render(
		<RecordList>
			<RecordList.Item>
				<RecordList.Title>A</RecordList.Title>
				<RecordList.Status>{7} %</RecordList.Status>
			</RecordList.Item>
		</RecordList>,
	);
	const status = screen.getByText('7 %');
	expect(status.type).toBe('Text');
	expect(style(status)).toMatchObject({ fontSize: 13, lineHeight: 20 });
});

test('null, false and fragments: hairlines between the rows really there, none for an empty list', async () => {
	const item = (t: string) => (
		<RecordList.Item key={t}>
			<RecordList.Title>{t}</RecordList.Title>
		</RecordList.Item>
	);
	await render(
		<View testID="wrap">
			<RecordList>
				{null}
				<>
					{item('A')}
					{item('B')}
				</>
				{false}
			</RecordList>
			<RecordList>{[]}</RecordList>
		</View>,
	);
	const [two, none] = (screen.getByTestId('wrap') as unknown as Node).children as Node[];
	expect(two!.children).toHaveLength(3);
	expect(style(two!.children[1])).toMatchObject({ height: 1 });
	expect(none!.children).toHaveLength(0);
});

test('the details: a full line, 13 px muted on a 20 px line, two lines at most', async () => {
	await render(row());
	const details = screen.getByText('Hery · 25 000 Ar · 14/12');
	expect(details.props.numberOfLines).toBe(2);
	expect(style(details)).toMatchObject({ fontSize: 13, lineHeight: 20, width: '100%' });
});

test('inside a list: the frame has the card radius and a border; a hairline sits between the rows only', async () => {
	await render(
		<View testID="wrap">
			<RecordList>
				{['A', 'B', 'C'].map((t) => (
					<RecordList.Item key={t}>
						<RecordList.Title>{t}</RecordList.Title>
					</RecordList.Item>
				))}
			</RecordList>
		</View>,
	);
	const frame = (screen.getByTestId('wrap') as unknown as Node).children[0] as Node;
	expect(style(frame)).toMatchObject({ overflow: 'hidden', borderWidth: 1 });
	expect(Number(style(frame).borderRadius)).toBeGreaterThan(0);
	expect(frame.children).toHaveLength(5);
	for (const i of [1, 3]) {
		expect(style(frame.children[i])).toMatchObject({ height: 1 });
	}
});

test('the skeleton mirrors the real row: same box, a 24 px pill, one bone per part, announced once', async () => {
	await render(
		<View testID="sk">
			<RecordList.Skeleton>
				<RecordList.Item.Skeleton>
					<RecordList.Title.Skeleton />
					<RecordList.Status.Skeleton />
					<RecordList.Details.Skeleton />
				</RecordList.Item.Skeleton>
			</RecordList.Skeleton>
		</View>,
	);
	const region = (screen.getByTestId('sk') as unknown as Node).children[0] as Node;
	expect(region.props.accessibilityLabel).toBe('Loading…');
	expect(region.props.accessibilityState).toMatchObject({ busy: true });
	const skRow = region.children[0] as Node;
	expect(style(skRow)).toMatchObject({ flexDirection: 'row', flexWrap: 'wrap', minHeight: 44, paddingBlock: 12 });
	const pill = JSON.stringify(screen.toJSON());
	expect(pill).toContain('"height":24');
});

test('Lead and Action stand outside the row button, before and after it, each with its own press', async () => {
	const onPress = jest.fn();
	const onPick = jest.fn();
	const onMenu = jest.fn();
	await render(
		<View testID="wrap">
			<RecordList>
				<RecordList.Item onPress={onPress} className="bg-secondary">
					<RecordList.Action>
						<Pressable accessibilityRole="button" accessibilityLabel="Actions of V-118" onPress={onMenu} />
					</RecordList.Action>
					<RecordList.Lead>
						<Pressable accessibilityRole="checkbox" accessibilityLabel="Select V-118" onPress={onPick} />
					</RecordList.Lead>
					<RecordList.Title>V-118</RecordList.Title>
				</RecordList.Item>
			</RecordList>
		</View>,
	);
	const frame = (screen.getByTestId('wrap') as unknown as Node).children[0] as Node;
	const slotted = frame.children[0] as Node;
	expect(style(slotted)).toMatchObject({ flexDirection: 'row', alignItems: 'center' });
	expect(slotted.children).toHaveLength(3);
	// The caller's class covers the whole row, its lead and its action included.
	expect(style(slotted).backgroundColor).toBeTruthy();
	const main = screen.getByRole('button', { name: 'V-118' });
	expect(slotted.children[1]).toBe(main);
	expect(style(main)).toMatchObject({ flexGrow: 1, minHeight: 44 });
	await fireEvent.press(screen.getByRole('checkbox', { name: 'Select V-118' }));
	await fireEvent.press(screen.getByRole('button', { name: 'Actions of V-118' }));
	expect(onPress).not.toHaveBeenCalled();
	expect(onPick).toHaveBeenCalledTimes(1);
	expect(onMenu).toHaveBeenCalledTimes(1);
	await fireEvent.press(main);
	expect(onPress).toHaveBeenCalledTimes(1);
});

test('the skeletons of Lead and Action: a 16 px bone before the row, a 32 px one after it', async () => {
	await render(
		<View testID="sk">
			<RecordList.Skeleton>
				<RecordList.Item.Skeleton>
					<RecordList.Lead.Skeleton />
					<RecordList.Title.Skeleton />
					<RecordList.Action.Skeleton />
				</RecordList.Item.Skeleton>
			</RecordList.Skeleton>
		</View>,
	);
	const region = (screen.getByTestId('sk') as unknown as Node).children[0] as Node;
	const [lead, , action] = (region.children[0] as Node).children as Node[];
	expect(style(lead!.children[0])).toMatchObject({ width: 16, height: 16 });
	expect(style(action!.children[0])).toMatchObject({ width: 32, height: 32 });
});
