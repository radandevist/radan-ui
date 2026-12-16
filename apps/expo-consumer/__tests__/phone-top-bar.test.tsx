import { readFileSync } from 'node:fs';

import { PageStack } from '@radandevist/radan-ui/page-transition';
import {
	HEADER_BORDER_THRESHOLD,
	PageTitleContext,
	PhoneTopBar,
	isScrolledPast,
} from '@radandevist/radan-ui/phone-top-bar';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { vars } from 'nativewind';
import { useState } from 'react';
import { BackHandler, DeviceEventEmitter, Pressable, Text, View } from 'react-native';
import { registerCSS } from 'react-native-css/jest';

const css = readFileSync('node_modules/.cache/tailwind-out.css', 'utf8');
beforeEach(() => {
	registerCSS(css, { inlineVariables: false, inlineRem: 16 });
});

type Host = { props: Record<string, unknown>; children: (Host | string)[] };
const flat = (style: unknown) => Object.assign({}, ...[style].flat(Infinity).filter(Boolean));
const styleOf = (node: unknown) => flat((node as Host).props.style);
const resolved = async (className: string) => {
	await render(<View testID="ref" className={className} />);
	return styleOf(screen.getByTestId('ref'));
};

// React Native's own Android BackHandler (the test platform is iOS, whose BackHandler does nothing): its real
// subscription list (called newest first) and the device event; `exitApp` runs when no listener handled the press.
const AndroidBackHandler = jest.requireActual('react-native/Libraries/Utilities/BackHandler.android').default;
let exitApp: jest.SpyInstance;
beforeEach(() => {
	jest.spyOn(BackHandler, 'addEventListener').mockImplementation(AndroidBackHandler.addEventListener);
	exitApp = jest.spyOn(AndroidBackHandler, 'exitApp').mockImplementation(() => undefined);
});
/** The Android back button; true when a listener handled it (the app was not left). */
const hardwareBack = () => {
	exitApp.mockClear();
	DeviceEventEmitter.emit('hardwareBackPress');
	return exitApp.mock.calls.length === 0;
};

const Bar = ({
	back,
	scrolled,
	onBack = () => undefined,
}: {
	back?: boolean;
	scrolled?: boolean;
	onBack?: () => void;
}) => (
	<View testID="w">
		<PhoneTopBar scrolled={scrolled}>
			<PhoneTopBar.Menu label="Menu" onPress={() => undefined} expanded={false} />
			{back && <PhoneTopBar.Back label="Back" onBack={onBack} />}
			<PhoneTopBar.Title path="/orders/1" fallback="Order" />
			<PhoneTopBar.Actions>
				<Pressable accessibilityRole="button" accessibilityLabel="Notifications" />
			</PhoneTopBar.Actions>
		</PhoneTopBar>
	</View>
);
const bar = () => (screen.getByTestId('w') as unknown as Host).children[0] as Host;

test('the bar: a row 10 px under the status bar, 16 px sides, the page background, a transparent hairline until scrolled', async () => {
	const background = await resolved('bg-background');
	const border = await resolved('bg-border');
	await render(<Bar />);
	expect(styleOf(bar())).toMatchObject({
		flexDirection: 'row',
		alignItems: 'center',
		gap: 8,
		paddingBlock: 10,
		paddingInline: 16,
		borderBottomWidth: 1,
		borderColor: '#0000',
		backgroundColor: background.backgroundColor,
	});
	await render(<Bar scrolled />);
	expect(styleOf(bar()).borderColor).toBe(border.backgroundColor);
});

test('scrolled: strictly past the 4 px threshold', () => {
	expect(HEADER_BORDER_THRESHOLD).toBe(4);
	expect(isScrolledPast(4, HEADER_BORDER_THRESHOLD)).toBe(false);
	expect(isScrolledPast(5, HEADER_BORDER_THRESHOLD)).toBe(true);
});

test("under the app's SafeAreaProvider the bar starts 10 px below the status bar's inset", async () => {
	await render(
		<View style={vars({ '--react-native-css-safe-area-inset-top': 40 })}>
			<Bar />
		</View>,
	);
	expect(styleOf(bar()).paddingTop).toBe(50);
});

test('the menu: a 44 px button announced with its label and expanded state', async () => {
	await render(<Bar />);
	const menu = screen.getByRole('button', { name: 'Menu' });
	expect(menu.props.accessibilityState).toMatchObject({ expanded: false });
	expect(styleOf(menu)).toMatchObject({ width: 44, height: 44, marginLeft: -4 });
});

test('a back arrow takes the menu’s place: the menu is gone, the arrow is a 44 px button in the leading slot', async () => {
	const { borderRadius } = await resolved('rounded-lg');
	await render(<Bar back />);
	expect(screen.queryByRole('button', { name: 'Menu' })).toBeNull();
	const back = screen.getByRole('button', { name: 'Back' });
	expect(styleOf(back)).toMatchObject({ width: 44, height: 44, marginLeft: -4, borderRadius });
	expect((bar().children[0] as Host).props.accessibilityLabel).toBe('Back');
	await render(<Bar />);
	expect(screen.getByRole('button', { name: 'Menu' })).toBeTruthy(); // back again once the arrow unmounts
});

test('the arrow calls onBack once per guard window; the Android back button calls the same onBack', async () => {
	jest.useFakeTimers({ now: 0, doNotFake: ['nextTick', 'setImmediate'] });
	try {
		const onBack = jest.fn();
		await render(<Bar back onBack={onBack} />);
		await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
		await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
		expect(onBack).toHaveBeenCalledTimes(1); // the double tap is swallowed
		jest.advanceTimersByTime(900);
		expect(hardwareBack()).toBe(true); // handled: the system does not leave the app
		expect(onBack).toHaveBeenCalledTimes(2);
	} finally {
		jest.useRealTimers();
	}
});

test('without an arrow the Android back button is left to the system (no listener handles it)', async () => {
	await render(<Bar />);
	expect(hardwareBack()).toBe(false);
});

test('the title: one line with an ellipsis, a 20 px semibold heading; the fallback until the screen publishes its own', async () => {
	await render(<Bar />);
	const title = screen.getByRole('header', { name: 'Order' });
	expect(title.props.numberOfLines).toBe(1);
	expect(styleOf(title)).toMatchObject({ fontSize: 20, lineHeight: 30, fontWeight: 600, flexGrow: 1 });
	await render(
		<PageTitleContext value={{ published: { path: '/orders/1', title: 'Order #12' }, publish: () => undefined }}>
			<Bar />
		</PageTitleContext>,
	);
	expect(screen.getByRole('header', { name: 'Order #12' })).toBeTruthy();
	await render(
		<PageTitleContext value={{ published: { path: '/orders', title: 'Orders' }, publish: () => undefined }}>
			<Bar />
		</PageTitleContext>,
	);
	expect(screen.getByRole('header', { name: 'Order' })).toBeTruthy(); // another path's title never shows
});

test("a page's PhoneTopBar.Action shows before the app's controls while the page is mounted, in place across re-renders", async () => {
	const Page = () => {
		const [n, setN] = useState(0);
		return (
			<PhoneTopBar.Action>
				<Pressable accessibilityRole="button" accessibilityLabel={`Edit ${n}`} onPress={() => setN(n + 1)} />
			</PhoneTopBar.Action>
		);
	};
	const Screen = ({ page }: { page: boolean }) => (
		<>
			<Bar />
			{page && <Page />}
		</>
	);
	await render(<Screen page />);
	const names = () => screen.getAllByRole('button').map((button) => button.props.accessibilityLabel);
	expect(names()).toEqual(['Menu', 'Edit 0', 'Notifications']);
	await fireEvent.press(screen.getByRole('button', { name: 'Edit 0' }));
	expect(names()).toEqual(['Menu', 'Edit 1', 'Notifications']);
	await screen.rerender(<Screen page={false} />);
	expect(names()).toEqual(['Menu', 'Notifications']);
});

test('the actions: a row pushed to the right, 8 px apart', async () => {
	await render(<Bar />);
	const actions = screen.getByRole('button', { name: 'Notifications' }).parent as unknown as Host;
	expect(styleOf(actions)).toMatchObject({ flexDirection: 'row', marginLeft: 'auto', gap: 8 });
});

test('the skeleton keeps the bar’s box: same height and padding, hidden, a 44 px bone and a 24 px title bone', async () => {
	await render(
		<>
			<View testID="real">
				<PhoneTopBar>
					<PhoneTopBar.Menu label="Menu" onPress={() => undefined} />
					<PhoneTopBar.Title path="/" fallback="Home" />
				</PhoneTopBar>
			</View>
			<View testID="skel">
				<PhoneTopBar.Skeleton />
			</View>
		</>,
	);
	const real = styleOf((screen.getByTestId('real') as unknown as Host).children[0]);
	const skeleton = (screen.getByTestId('skel', { includeHiddenElements: true }) as unknown as Host).children[0] as Host;
	expect(skeleton.props.accessibilityElementsHidden).toBe(true);
	const box = styleOf(skeleton);
	for (const key of ['paddingTop', 'paddingBlock', 'paddingInline', 'borderBottomWidth', 'gap'] as const) {
		expect(box[key]).toBe(real[key]);
	}
	const [button, title] = skeleton.children as Host[];
	expect(styleOf(button)).toMatchObject({ width: 44, height: 44, marginLeft: -4 });
	expect(styleOf(title)).toMatchObject({ height: 24, width: 160 });
	// The 44 px row is the tallest child of both: equal heights (10 + 44 + 10 + 1).
	expect(styleOf(screen.getByRole('button', { name: 'Menu' })).height).toBe(styleOf(button).height);
});

test('dark: the bar takes the dark background', async () => {
	await render(
		<View className="dark" testID="w">
			<PhoneTopBar>
				<Text>x</Text>
			</PhoneTopBar>
		</View>,
	);
	expect(styleOf(bar()).backgroundColor).toBe('#18181b');
});

test('in a PageStack, the bar shows only the current screen’s actions, at every point of a push and of the back', async () => {
	jest.useFakeTimers();
	try {
		const Page = ({ name }: { name: string }) => (
			<>
				<Text>{name}</Text>
				<PhoneTopBar.Action>
					<Pressable accessibilityRole="button" accessibilityLabel={`Edit ${name}`} />
				</PhoneTopBar.Action>
			</>
		);
		const Shell = ({ name, direction }: { name: string; direction?: 'push' | 'back' }) => (
			<>
				<Bar />
				<View className="h-96">
					<PageStack screen={name} direction={direction} transitionStyle="ios">
						<Page name={name} />
					</PageStack>
				</View>
			</>
		);
		const slot = () =>
			screen
				.getAllByRole('button', { includeHiddenElements: true })
				.map((button) => button.props.accessibilityLabel)
				.filter((label) => String(label).startsWith('Edit'));
		await render(<Shell name="a" />);
		expect(slot()).toEqual(['Edit a']);
		await screen.rerender(<Shell name="b" direction="push" />);
		expect(slot()).toEqual(['Edit b']); // the first frame of the run: a's action already gone
		await act(async () => jest.advanceTimersByTime(100));
		expect(slot()).toEqual(['Edit b']);
		await act(async () => jest.advanceTimersByTime(1000));
		expect(slot()).toEqual(['Edit b']); // a is kept mounted, hidden: its action stays out
		await screen.rerender(<Shell name="a" direction="back" />);
		expect(slot()).toEqual(['Edit a']);
		await act(async () => jest.advanceTimersByTime(1000));
		expect(slot()).toEqual(['Edit a']);
	} finally {
		jest.useRealTimers();
	}
});
