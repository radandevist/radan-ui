import { readFileSync } from 'node:fs';

import {
	PageBack,
	PageStack,
	STORAGE_KEY,
	TRANSITION_STYLES,
	directionOf,
	resolveTransitionStyle,
	useIsCurrentScreen,
	type Direction,
	type TransitionStyle,
} from '@radandevist/radan-ui/page-transition';
import { Sheet } from '@radandevist/radan-ui/sheet';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { useEffect, useState } from 'react';
import {
	AccessibilityInfo,
	Animated,
	BackHandler,
	DeviceEventEmitter,
	Dimensions,
	Keyboard,
	Platform,
	Pressable,
	Text,
	View,
} from 'react-native';
import { registerCSS } from 'react-native-css/jest';

const css = readFileSync('node_modules/.cache/tailwind-out.css', 'utf8');
beforeEach(() => {
	registerCSS(css, { inlineVariables: false, inlineRem: 16 });
});

type Host = { props: Record<string, unknown>; children: (Host | string)[] };
const flat = (style: unknown) => Object.assign({}, ...[style].flat(Infinity).filter(Boolean));
const styleOf = (node: unknown) => flat((node as Host).props.style);

let setReduced: (enabled: boolean) => void = () => undefined;
beforeAll(() => {
	jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false);
	jest.spyOn(AccessibilityInfo, 'addEventListener').mockImplementation((_event, handler) => {
		setReduced = handler as (enabled: boolean) => void;
		return { remove: () => undefined };
	});
});

// React Native's own Android BackHandler (the test platform is iOS, whose BackHandler does nothing): its real
// subscription list (called newest first) and the device event the system sends; `exitApp` is what happens when no
// listener handled the press.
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

describe('PageBack', () => {
	test('a 44 px button announced with its label, the control radius; the default arrow is drawn and hidden', async () => {
		await render(<PageBack label="Back" onBack={() => undefined} />);
		const button = screen.getByRole('button', { name: 'Back' });
		expect(styleOf(button)).toMatchObject({ width: 44, height: 44, borderRadius: 14, alignItems: 'center' });
		const arrow = (button as unknown as Host).children[0] as Host;
		expect(arrow.props.accessibilityElementsHidden).toBe(true);
		expect(styleOf(arrow)).toMatchObject({ width: 24, height: 24 });
	});

	test('guarded: a double tap calls onBack once; a rejected onBack is swallowed; the Android back button is the arrow', async () => {
		jest.useFakeTimers({ now: 0, doNotFake: ['nextTick', 'setImmediate'] });
		try {
			const onBack = jest.fn(() => Promise.reject(new Error('cancelled')));
			await render(<PageBack label="Back" onBack={onBack} />);
			await fireEvent.press(screen.getByRole('button'));
			await fireEvent.press(screen.getByRole('button'));
			expect(onBack).toHaveBeenCalledTimes(1);
			jest.advanceTimersByTime(900);
			expect(hardwareBack()).toBe(true); // handled: the app is not left
			expect(onBack).toHaveBeenCalledTimes(2);
		} finally {
			jest.useRealTimers();
		}
	});

	test('an onBack that throws does not escape the press, and the arrow still works after the guard window', async () => {
		jest.useFakeTimers({ now: 0, doNotFake: ['nextTick', 'setImmediate'] });
		try {
			const onBack = jest.fn(() => {
				throw new Error('boom');
			});
			await render(<PageBack label="Back" onBack={onBack} />);
			await fireEvent.press(screen.getByRole('button'));
			jest.advanceTimersByTime(900);
			await fireEvent.press(screen.getByRole('button'));
			expect(onBack).toHaveBeenCalledTimes(2);
		} finally {
			jest.useRealTimers();
		}
	});

	test('React Native calls the newest arrow first: it answers alone; unmounted, the back goes to the system', async () => {
		const first = jest.fn();
		const second = jest.fn();
		await render(
			<>
				<PageBack label="A" onBack={first} />
				<PageBack label="B" onBack={second} />
			</>,
		);
		expect(hardwareBack()).toBe(true);
		expect(second).toHaveBeenCalledTimes(1);
		expect(first).not.toHaveBeenCalled();
		await screen.unmount();
		expect(hardwareBack()).toBe(false); // no arrow: React Native's default (leave the app)
	});

	test('the skeleton: one hidden 44 px bone with the control radius', async () => {
		await render(
			<View testID="w">
				<PageBack.Skeleton />
			</View>,
		);
		const bone = (screen.getByTestId('w') as unknown as Host).children[0] as Host;
		expect(bone.props.accessibilityElementsHidden).toBe(true);
		expect(styleOf(bone)).toMatchObject({ width: 44, height: 44, borderRadius: 14 });
		expect(screen.queryByRole('button')).toBeNull();
	});
});

describe('style', () => {
	test('auto follows the platform: Android material, iOS ios; an explicit style is kept', () => {
		const os = Platform.OS;
		try {
			Platform.OS = 'android';
			expect(resolveTransitionStyle('auto')).toBe('material');
			Platform.OS = 'ios';
			expect(resolveTransitionStyle('auto')).toBe('ios');
			expect(resolveTransitionStyle('none')).toBe('none');
			expect(resolveTransitionStyle('material')).toBe('material');
		} finally {
			Platform.OS = os;
		}
	});

	test('the shared setting and direction rules come with the native entry', () => {
		expect(STORAGE_KEY).toBe('radan-ui:page-transition');
		expect(TRANSITION_STYLES).toEqual(['auto', 'ios', 'material', 'none']);
		expect(
			directionOf({ path: '/orders', index: 0, overlay: false }, { path: '/orders/1', index: 1, overlay: false }),
		).toBe('push');
	});
});

describe('PageStack', () => {
	// Counts mounts per screen: a screen that keeps its instance keeps its state (and its scroll).
	const mounts: Record<string, number> = {};
	// A screen with its own state (a counter) and its own back arrow.
	const Screen = ({ name, onBack }: { name: string; onBack?: () => void }) => {
		const [taps, setTaps] = useState(0);
		useEffect(() => {
			mounts[name] = (mounts[name] ?? 0) + 1;
		}, [name]);
		return (
			<>
				<Text>{name}</Text>
				<Pressable accessibilityRole="button" accessibilityLabel={`tap ${name}`} onPress={() => setTaps(taps + 1)}>
					<Text>{`${name} taps ${taps}`}</Text>
				</Pressable>
				{onBack && <PageBack label={`back ${name}`} onBack={onBack} />}
			</>
		);
	};
	const Stack = ({
		screen: name,
		direction,
		style,
		onBack,
	}: {
		screen: string;
		direction?: Direction;
		style?: TransitionStyle;
		onBack?: () => void;
	}) => (
		<View testID="w">
			<PageStack screen={name} direction={direction} transitionStyle={style}>
				<Screen name={name} onBack={onBack} />
			</PageStack>
		</View>
	);
	const layers = () => ((screen.getByTestId('w') as unknown as Host).children[0] as Host).children as Host[];
	// A layer: the Animated.View placed by style, the View that fills it, the screen's first Text.
	const text = (layer: Host) => ((layer.children[0] as Host).children[0] as Host).children.join('');
	const layer = (name: string) => layers().find((candidate) => text(candidate) === name)!;
	const drawn = () =>
		layers()
			.filter((candidate) => styleOf(candidate).opacity !== 0)
			.map(text);
	const width = Dimensions.get('window').width;
	const finish = () => act(async () => jest.advanceTimersByTime(1000));

	beforeEach(() => {
		jest.useFakeTimers();
		for (const key of Object.keys(mounts)) {
			delete mounts[key];
		}
	});
	afterEach(() => jest.useRealTimers());

	test('the first screen and a change with no direction: no animation, the new screen drawn, the old one kept hidden', async () => {
		const timing = jest.spyOn(Animated, 'timing');
		await render(<Stack screen="a" style="ios" />);
		expect(layers()).toHaveLength(1);
		expect(styleOf((screen.getByTestId('w') as unknown as Host).children[0])).toMatchObject({
			flexGrow: 1,
			overflow: 'hidden',
		});
		expect(styleOf(layers()[0])).toMatchObject({
			position: 'absolute',
			top: 0,
			left: 0,
			right: 0,
			bottom: 0,
			opacity: 1,
		});
		await screen.rerender(<Stack screen="b" style="ios" />);
		expect(drawn()).toEqual(['b']);
		expect(timing).not.toHaveBeenCalled();
		timing.mockRestore();
	});

	test('ios push: the new screen covers from the right over 350 ms; the old one stays mounted under it, inert, then hidden', async () => {
		const timing = jest.spyOn(Animated, 'timing');
		await render(<Stack screen="a" style="ios" />);
		await screen.rerender(<Stack screen="b" direction="push" style="ios" />);
		const [under, over] = layers();
		expect(text(under!)).toBe('a');
		expect(text(over!)).toBe('b');
		expect(under!.props.accessibilityElementsHidden).toBe(true);
		expect(under!.props.pointerEvents).toBe('none');
		expect(styleOf(over).transform).toEqual([{ translateX: width }]);
		expect(styleOf(under).transform).toEqual([{ translateX: 0 }]);
		expect(timing).toHaveBeenCalledWith(
			expect.anything(),
			expect.objectContaining({ toValue: 1, duration: 350, useNativeDriver: true }),
		);
		expect(mounts).toEqual({ a: 1, b: 1 });
		await finish();
		expect(drawn()).toEqual(['b']);
		// a is kept: mounted, transparent, out of the screen reader, untouchable.
		expect(styleOf(layer('a')).opacity).toBe(0);
		expect(layer('a').props.accessibilityElementsHidden).toBe(true);
		expect(layer('a').props.pointerEvents).toBe('none');
		expect(screen.queryByText('a')).toBeNull();
		expect(mounts).toEqual({ a: 1, b: 1 });
		timing.mockRestore();
	});

	test('back reveals the earlier screen as it was left (same instance, its state), then drops the screen gone back from', async () => {
		await render(<Stack screen="a" style="ios" />);
		await fireEvent.press(screen.getByRole('button', { name: 'tap a' }));
		await fireEvent.press(screen.getByRole('button', { name: 'tap a' }));
		await screen.rerender(<Stack screen="b" direction="push" style="ios" />);
		await finish();
		await screen.rerender(<Stack screen="a" direction="back" style="ios" />);
		expect(screen.getByText('a taps 2')).toBeTruthy(); // its real content at once, no remount
		const [under, over] = layers();
		expect(text(under!)).toBe('a');
		expect(text(over!)).toBe('b'); // the leaving screen is drawn over the one it reveals
		expect(over!.props.accessibilityElementsHidden).toBe(true);
		expect(styleOf(under).transform).toEqual([{ translateX: -0.3 * width }]);
		expect(styleOf(under!.children.at(-1))).toMatchObject({ opacity: 0.1, position: 'absolute' });
		await finish();
		expect(layers().map(text)).toEqual(['a']); // b is gone: opening it again starts it fresh
		expect(mounts).toEqual({ a: 1, b: 1 });
		await screen.rerender(<Stack screen="b" direction="push" style="ios" />);
		expect(mounts).toEqual({ a: 1, b: 2 });
	});

	test('a back with no animation (style none) drops the screen gone back from at once', async () => {
		await render(<Stack screen="a" style="none" />);
		await screen.rerender(<Stack screen="b" direction="push" style="none" />);
		expect(layers().map(text)).toEqual(['a', 'b']);
		await screen.rerender(<Stack screen="a" direction="back" style="none" />);
		expect(layers().map(text)).toEqual(['a']);
		expect(mounts).toEqual({ a: 1, b: 1 });
	});

	test('at most 5 screens are kept: the oldest is let go past that', async () => {
		await render(<Stack screen="s0" style="none" />);
		for (const name of ['s1', 's2', 's3', 's4', 's5']) {
			await screen.rerender(<Stack screen={name} direction="push" style="none" />);
		}
		expect(layers().map(text)).toEqual(['s1', 's2', 's3', 's4', 's5']);
	});

	test('material push: 30 px shared axis over 300 ms, the old fades out in 90 ms, the new fades in 210 ms after it', async () => {
		const timing = jest.spyOn(Animated, 'timing');
		await render(<Stack screen="a" style="material" />);
		await screen.rerender(<Stack screen="b" direction="push" style="material" />);
		expect(styleOf(layer('b'))).toMatchObject({ opacity: 0, transform: [{ translateX: 30 }] });
		expect(styleOf(layer('a'))).toMatchObject({ opacity: 1, transform: [{ translateX: 0 }] });
		const configs = timing.mock.calls.map(([, config]) => config);
		expect(configs).toEqual(
			expect.arrayContaining([
				expect.objectContaining({ duration: 300 }),
				expect.objectContaining({ duration: 90, delay: 0 }),
				expect.objectContaining({ duration: 210, delay: 90 }),
			]),
		);
		await finish();
		expect(drawn()).toEqual(['b']);
		timing.mockRestore();
	});

	test('material back: mirrored, the revealed screen comes from 30 px to the left', async () => {
		await render(<Stack screen="b" style="material" />);
		await screen.rerender(<Stack screen="a" direction="back" style="material" />);
		expect(styleOf(layer('a'))).toMatchObject({ opacity: 0, transform: [{ translateX: -30 }] });
	});

	test('fade: Material fades through (0.92 scale); iPhone switches at once', async () => {
		await render(<Stack screen="a" style="material" />);
		await screen.rerender(<Stack screen="b" direction="fade" style="material" />);
		expect(styleOf(layer('b'))).toMatchObject({ opacity: 0, transform: [{ scale: 0.92 }] });
		await render(<Stack screen="a" style="ios" />);
		await screen.rerender(<Stack screen="b" direction="fade" style="ios" />);
		expect(drawn()).toEqual(['b']);
	});

	test('style none and reduced motion: no slide, the screen swaps at once', async () => {
		await render(<Stack screen="a" style="none" />);
		await screen.rerender(<Stack screen="b" direction="push" style="none" />);
		expect(drawn()).toEqual(['b']);
		await act(async () => setReduced(true));
		await render(<Stack screen="a" style="ios" />);
		await screen.rerender(<Stack screen="b" direction="push" style="ios" />);
		expect(drawn()).toEqual(['b']);
		await act(async () => setReduced(false));
	});

	test('a push interrupted by a back plays the same run back from where it is: no jump, then the push is undone', async () => {
		const timing = jest.spyOn(Animated, 'timing');
		await render(<Stack screen="a" style="ios" />);
		await screen.rerender(<Stack screen="b" direction="push" style="ios" />);
		const before = { a: styleOf(layer('a')).transform, b: styleOf(layer('b')).transform };
		timing.mockClear();
		await screen.rerender(<Stack screen="a" direction="back" style="ios" />);
		// The same geometry and values: each screen is where it was, now heading back to 0.
		expect(styleOf(layer('a')).transform).toEqual(before.a);
		expect(styleOf(layer('b')).transform).toEqual(before.b);
		expect(timing.mock.calls.map(([, config]) => config.toValue)).toEqual([0, 0]);
		expect(layers().map(text)).toEqual(['a', 'b']); // b still over a, sliding back out
		expect(layer('a').props.accessibilityElementsHidden).toBe(false); // a is the current screen again
		expect(layer('b').props.pointerEvents).toBe('none');
		await finish();
		expect(layers().map(text)).toEqual(['a']);
		expect(mounts).toEqual({ a: 1, b: 1 });
		timing.mockRestore();
	});

	test('the Android back button: only the current screen’s arrow answers, never a kept or leaving screen’s', async () => {
		const backA = jest.fn();
		const backB = jest.fn();
		await render(<Stack screen="a" style="ios" onBack={backA} />);
		await screen.rerender(<Stack screen="b" direction="push" style="ios" onBack={backB} />);
		expect(hardwareBack()).toBe(true); // mid-run: b is current
		await finish();
		expect(hardwareBack()).toBe(true);
		expect(backB).toHaveBeenCalledTimes(2); // the guard window passed between the two presses
		expect(backA).not.toHaveBeenCalled();
	});

	test('every screen change dismisses the keyboard (a field of the screen left never keeps it over the new one)', async () => {
		const dismiss = jest.spyOn(Keyboard, 'dismiss').mockImplementation(() => undefined);
		await render(<Stack screen="a" style="ios" />);
		expect(dismiss).not.toHaveBeenCalled(); // not on the first screen
		await screen.rerender(<Stack screen="b" direction="push" style="ios" />);
		expect(dismiss).toHaveBeenCalledTimes(1);
		await screen.rerender(<Stack screen="c" style="none" />);
		expect(dismiss).toHaveBeenCalledTimes(2); // a swap with no animation too
		await screen.rerender(<Stack screen="c" style="none" />);
		expect(dismiss).toHaveBeenCalledTimes(2); // a re-render is no change
		dismiss.mockRestore();
	});

	test('an open Sheet hides while its screen is not current (a push), and shows again, still open, on the back', async () => {
		// The Modal host: a hidden Modal renders nothing (React Native's Modal returns null while not visible).
		const modalUp = () => {
			const walk = (node: Host | string): boolean =>
				typeof node !== 'string' && ((node as Host & { type: unknown }).type === 'Modal' || node.children.some(walk));
			return walk(screen.container as unknown as Host);
		};
		const WithSheet = ({ name }: { name: string }) =>
			name === 'a' ? (
				<Sheet open onOpenChange={() => undefined}>
					<Sheet.Content title="Filters">
						<Text>Sheet body</Text>
					</Sheet.Content>
				</Sheet>
			) : (
				<Text>{name}</Text>
			);
		const Shell = ({ name, direction }: { name: string; direction?: Direction }) => (
			<PageStack screen={name} direction={direction} transitionStyle="ios">
				<WithSheet name={name} />
			</PageStack>
		);
		await render(<Shell name="a" />);
		expect(modalUp()).toBe(true);
		expect(screen.getByText('Sheet body')).toBeTruthy();
		await screen.rerender(<Shell name="b" direction="push" />);
		expect(modalUp()).toBe(false); // at once, from the first frame of the push
		await finish();
		expect(modalUp()).toBe(false); // a is kept behind: its sheet stays hidden
		await screen.rerender(<Shell name="a" direction="back" />);
		expect(modalUp()).toBe(true); // back on a: the sheet is there again, still open
		expect(screen.getByText('Sheet body')).toBeTruthy();
	});

	test('useIsCurrentScreen: true outside a stack', async () => {
		const Probe = () => <Text>{String(useIsCurrentScreen())}</Text>;
		await render(<Probe />);
		expect(screen.getByText('true')).toBeTruthy();
	});
});
