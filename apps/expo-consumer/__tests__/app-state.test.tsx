import { readFileSync } from 'node:fs';

import {
	EmptyState,
	ErrorState,
	ForbiddenState,
	LoadErrorState,
	NotFoundState,
	OfflineState,
	ServerErrorState,
} from '@radandevist/radan-ui/app-state';
import { Button } from '@radandevist/radan-ui/button';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo, Platform, Text, View } from 'react-native';
import { registerCSS } from 'react-native-css/jest';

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

const Glyph = ({ className }: { className?: string }) => <View testID="glyph" className={className} />;

let announce: jest.SpyInstance;
beforeEach(() => {
	announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => undefined);
});
afterEach(() => announce.mockRestore());

test('ErrorState (iOS): an alert block, centred on its screen, announced once with its title and sentence', async () => {
	await render(
		<ErrorState testID="root">
			<ErrorState.Pictogram icon={Glyph} tone="danger" />
			<ErrorState.Title>Something went wrong</ErrorState.Title>
			<ErrorState.Description>Try again in a moment.</ErrorState.Description>
			<ErrorState.Actions>
				<Button>Try again</Button>
			</ErrorState.Actions>
		</ErrorState>,
	);
	expect(styleOf(screen.getByTestId('root'))).toMatchObject({
		flexGrow: 1,
		alignItems: 'center',
		justifyContent: 'center',
	});
	const block = kids(screen.getByTestId('root'))[0]!;
	expect(block.props.accessibilityRole).toBe('alert');
	expect(block.props.accessibilityLiveRegion).toBe('assertive');
	expect(styleOf(block)).toMatchObject({ width: '100%', alignItems: 'center', maxWidth: 384 });
	expect(announce).toHaveBeenCalledTimes(1);
	expect(announce).toHaveBeenCalledWith('Something went wrong. Try again in a moment.');
	expect(screen.getByRole('header', { name: 'Something went wrong' })).toBeTruthy();
	expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy(); // the action is reachable
	await screen.rerender(
		<ErrorState testID="root">
			<ErrorState.Title>Something went wrong</ErrorState.Title>
		</ErrorState>,
	);
	expect(announce).toHaveBeenCalledTimes(1); // never again on a re-render
});

test('ErrorState: the type is the web one (20 px semibold title, 14 px muted sentence), centred text', async () => {
	await render(
		<ErrorState>
			<ErrorState.Title>T</ErrorState.Title>
			<ErrorState.Description>D</ErrorState.Description>
		</ErrorState>,
	);
	const title = styleOf(screen.getByText('T'));
	const description = styleOf(screen.getByText('D'));
	const muted = await resolved('bg-muted-foreground');
	expect(title).toMatchObject({ fontSize: 20, fontWeight: 600, textAlign: 'center', marginTop: 16 });
	expect(description).toMatchObject({ fontSize: 14, textAlign: 'center', marginTop: 8, color: muted.backgroundColor });
	expect(title.lineHeight).toBe(28);
});

test('ErrorState.Pictogram: hidden from the reader, 144 px, two rings and a tinted tile; the glyph gets 32 px and the tone colour', async () => {
	await render(
		<ErrorState>
			<ErrorState.Pictogram icon={Glyph} tone="warning" />
		</ErrorState>,
	);
	const glyph = screen.getByTestId('glyph', { includeHiddenElements: true });
	const tile = glyph.parent as unknown as Host;
	const pictogram = tile.parent as unknown as Host;
	expect(pictogram.props.accessibilityElementsHidden).toBe(true);
	expect(pictogram.props.importantForAccessibility).toBe('no-hide-descendants');
	expect(styleOf(pictogram)).toMatchObject({ width: 144, height: 144, alignItems: 'center', justifyContent: 'center' });
	const [ring, inner] = kids(pictogram);
	expect(styleOf(ring)).toMatchObject({
		position: 'absolute',
		opacity: 0.3,
		borderRadius: Number.MAX_SAFE_INTEGER - 1,
	});
	expect(styleOf(inner)).toMatchObject({ position: 'absolute', opacity: 0.6, inset: 16 });
	expect(styleOf(tile)).toMatchObject({ width: 64, height: 64, borderWidth: 1, borderRadius: 14 });
	const tint = await resolved('bg-[var(--radan-ui-status-pending-foreground)]');
	expect(styleOf(glyph)).toMatchObject({ width: 32, height: 32, color: tint.backgroundColor });
});

test('ErrorState role="status": a polite live region, not an alert, not announced on mount', async () => {
	await render(
		<ErrorState role="status" testID="root">
			<ErrorState.Title>Offline</ErrorState.Title>
		</ErrorState>,
	);
	const block = kids(screen.getByTestId('root'))[0]!;
	expect(block.props.accessibilityRole).toBeUndefined();
	expect(block.props.accessibilityLiveRegion).toBe('polite');
	expect(announce).not.toHaveBeenCalled();
});

test('ErrorState.Title accessibilityRole="text": the look without a heading (the web render={<div />})', async () => {
	await render(
		<ErrorState role="status">
			<ErrorState.Title accessibilityRole="text">Inline</ErrorState.Title>
		</ErrorState>,
	);
	expect(screen.queryByRole('header')).toBeNull();
	expect(styleOf(screen.getByText('Inline')).fontSize).toBe(20);
});

test('ErrorState.Details: a 44 px row announced collapsed; a press shows the raw error in mono 11 px, a second folds it', async () => {
	await render(
		<ErrorState role="status">
			<ErrorState.Details label="Details">TypeError: x is undefined</ErrorState.Details>
		</ErrorState>,
	);
	const row = screen.getByRole('button', { name: 'Details' });
	expect(row.props.accessibilityState).toMatchObject({ expanded: false });
	expect(styleOf(row)).toMatchObject({ minHeight: 44, flexDirection: 'row', alignItems: 'center' });
	expect(screen.queryByText('TypeError: x is undefined')).toBeNull();
	await fireEvent.press(row);
	expect(screen.getByRole('button', { name: 'Details' }).props.accessibilityState).toMatchObject({ expanded: true });
	const pre = styleOf(screen.getByText('TypeError: x is undefined'));
	expect(pre).toMatchObject({ fontSize: 11, lineHeight: 16 });
	expect(String(pre.fontFamily)).toMatch(/mono|menlo/i);
	await fireEvent.press(screen.getByRole('button', { name: 'Details' }));
	expect(screen.queryByText('TypeError: x is undefined')).toBeNull();
});

test.each([
	['not_found', NotFoundState, 'alert'],
	['forbidden', ForbiddenState, 'alert'],
	['server', ServerErrorState, 'alert'],
	['unknown', LoadErrorState, 'alert'],
	['offline', OfflineState, undefined],
] as const)(
	'%s: the ready-made screen draws its pictogram, its role and carries its kind as testID',
	async (kind, Page, role) => {
		await render(
			<Page>
				<Page.Title>Title</Page.Title>
				<Page.Description>Sentence</Page.Description>
				<Page.Actions>
					<Button>Back</Button>
				</Page.Actions>
			</Page>,
		);
		const root = screen.getByTestId(kind);
		const [block] = kids(root);
		expect(block!.props.accessibilityRole).toBe(role);
		const pictogram = kids(block)[0]!;
		expect(pictogram.props.accessibilityElementsHidden).toBe(true);
		expect(styleOf(pictogram)).toMatchObject({ width: 144, height: 144 });
		const glyph = kids(kids(pictogram)[2])[0]!;
		expect(styleOf(glyph)).toMatchObject({ width: 32, height: 32 }); // the drawn glyph's box
		expect(kids(glyph).length).toBeGreaterThan(1); // drawn, not empty
		expect(screen.getByRole('button', { name: 'Back' })).toBeTruthy();
	},
);

test('EmptyState: 48 px of room, the 120 px pictogram on two card rings, an 18 px heading on a 23.4 px line, 14 px text', async () => {
	await render(
		<EmptyState testID="root">
			<EmptyState.Pictogram icon={Glyph} />
			<EmptyState.Title>No orders</EmptyState.Title>
			<EmptyState.Text>They show up here.</EmptyState.Text>
			<EmptyState.Actions>
				<Button>New order</Button>
			</EmptyState.Actions>
		</EmptyState>,
	);
	expect(styleOf(screen.getByTestId('root'))).toMatchObject({ paddingBlock: 48, alignItems: 'center' });
	const glyph = screen.getByTestId('glyph', { includeHiddenElements: true });
	const tile = glyph.parent as unknown as Host;
	const pictogram = tile.parent as unknown as Host;
	expect(pictogram.props.accessibilityElementsHidden).toBe(true);
	expect(styleOf(pictogram)).toMatchObject({ width: 120, height: 120 });
	expect(styleOf(kids(pictogram)[1])).toMatchObject({ inset: 14, opacity: 0.9 });
	expect(styleOf(tile)).toMatchObject({ width: 56, height: 56, borderRadius: 14 });
	const muted = await resolved('bg-muted-foreground');
	expect(styleOf(glyph)).toMatchObject({ width: 28, height: 28, color: muted.backgroundColor });
	await render(
		<EmptyState>
			<EmptyState.Title>No orders</EmptyState.Title>
			<EmptyState.Text>They show up here.</EmptyState.Text>
			<EmptyState.Actions>
				<Button>New order</Button>
			</EmptyState.Actions>
		</EmptyState>,
	);
	expect(screen.getByRole('header', { name: 'No orders' })).toBeTruthy();
	expect(styleOf(screen.getByText('No orders'))).toMatchObject({ fontSize: 18, lineHeight: 23.4, fontWeight: 600 });
	expect(styleOf(screen.getByText('They show up here.'))).toMatchObject({ fontSize: 14, lineHeight: 21 });
	const actions = screen.getByRole('button', { name: 'New order' }).parent as unknown as Host;
	expect(styleOf(actions)).toMatchObject({ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 });
});

test('EmptyState size="compact": 32 px of room, a 96 px pictogram, a 16 px title on 20.8 px, 13.5 px text on 20.25 px', async () => {
	await render(
		<EmptyState size="compact" testID="root">
			<EmptyState.Pictogram icon={Glyph} className="text-[var(--radan-ui-status-success-foreground)]" />
			<EmptyState.Title>Nothing</EmptyState.Title>
			<EmptyState.Text>Yet.</EmptyState.Text>
		</EmptyState>,
	);
	expect(styleOf(screen.getByTestId('root'))).toMatchObject({ paddingBlock: 32 });
	const glyph = screen.getByTestId('glyph', { includeHiddenElements: true });
	expect(styleOf((glyph.parent as unknown as Host).parent)).toMatchObject({ width: 96, height: 96 });
	expect(styleOf(glyph)).toMatchObject({ width: 24, height: 24 });
	expect(styleOf(glyph).color).not.toBe((await resolved('bg-muted-foreground')).backgroundColor); // the override replaces the tint
	await render(
		<EmptyState size="compact">
			<EmptyState.Title>Nothing</EmptyState.Title>
			<EmptyState.Text>Yet.</EmptyState.Text>
		</EmptyState>,
	);
	expect(styleOf(screen.getByText('Nothing'))).toMatchObject({ fontSize: 16, lineHeight: 20.8 });
	expect(styleOf(screen.getByText('Yet.'))).toMatchObject({ fontSize: 13.5, lineHeight: 20.25 });
});

test('dark: a .dark ancestor switches the empty tile to the dark background', async () => {
	await render(
		<View className="dark">
			<EmptyState>
				<EmptyState.Pictogram icon={Glyph} />
				<Text>x</Text>
			</EmptyState>
		</View>,
	);
	const tile = screen.getByTestId('glyph', { includeHiddenElements: true }).parent;
	expect(styleOf(tile).backgroundColor).toBe('#18181b');
});

test('ErrorState (Android): an assertive live region, no extra announcement (TalkBack reads the region, never twice)', async () => {
	const os = Platform.OS;
	Platform.OS = 'android';
	try {
		await render(
			<ErrorState testID="root">
				<ErrorState.Title>Something went wrong</ErrorState.Title>
				<ErrorState.Description>Try again in a moment.</ErrorState.Description>
			</ErrorState>,
		);
		const block = kids(screen.getByTestId('root'))[0]!;
		expect(block.props.accessibilityRole).toBe('alert');
		expect(block.props.accessibilityLiveRegion).toBe('assertive');
		expect(announce).not.toHaveBeenCalled();
	} finally {
		Platform.OS = os;
	}
});
