import { readFileSync } from 'node:fs';

import {
	PageBack,
	PageStack,
	STORAGE_KEY,
	TRANSITION_STYLES,
	directionOf,
	resolveTransitionStyle,
	type Direction,
	type TransitionStyle,
} from '@radandevist/radan-ui/page-transition';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, BackHandler, Dimensions, Platform, Text, View } from 'react-native';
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

let backListeners: (() => boolean | null | undefined)[] = [];
beforeEach(() => {
	backListeners = [];
	jest.spyOn(BackHandler, 'addEventListener').mockImplementation((_event, handler) => {
		backListeners.push(handler);
		return { remove: () => void (backListeners = backListeners.filter((h) => h !== handler)) };
	});
});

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
			expect(backListeners).toHaveLength(1);
			expect(backListeners[0]!()).toBe(true);
			expect(onBack).toHaveBeenCalledTimes(2);
		} finally {
			jest.useRealTimers();
		}
	});

	test('the newest arrow answers the Android back button; an unmounted one lets go', async () => {
		const first = jest.fn();
		const second = jest.fn();
		await render(
			<>
				<PageBack label="A" onBack={first} />
				<PageBack label="B" onBack={second} />
			</>,
		);
		[...backListeners].reverse().some((handler) => handler());
		expect(second).toHaveBeenCalledTimes(1);
		expect(first).not.toHaveBeenCalled();
		await screen.unmount();
		expect(backListeners).toHaveLength(0);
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
	const Screen = ({ name }: { name: string }) => {
		useEffect(() => {
			mounts[name] = (mounts[name] ?? 0) + 1;
		}, [name]);
		return <Text>{name}</Text>;
	};
	const Stack = ({
		screen: name,
		direction,
		style,
	}: {
		screen: string;
		direction?: Direction;
		style?: TransitionStyle;
	}) => (
		<View testID="w">
			<PageStack screen={name} direction={direction} transitionStyle={style}>
				<Screen name={name} />
			</PageStack>
		</View>
	);
	const layers = () => ((screen.getByTestId('w') as unknown as Host).children[0] as Host).children as Host[];
	// A layer: the Animated.View placed by style, the View that fills it, the screen's Text.
	const text = (layer: Host) => ((layer.children[0] as Host).children[0] as Host).children.join('');
	const width = Dimensions.get('window').width;

	beforeEach(() => {
		jest.useFakeTimers();
		for (const key of Object.keys(mounts)) {
			delete mounts[key];
		}
	});
	afterEach(() => jest.useRealTimers());

	test('the first screen and a change with no direction: no animation, one layer filling the stack', async () => {
		const timing = jest.spyOn(Animated, 'timing');
		await render(<Stack screen="a" style="ios" />);
		expect(layers()).toHaveLength(1);
		expect(styleOf((screen.getByTestId('w') as unknown as Host).children[0])).toMatchObject({
			flexGrow: 1,
			overflow: 'hidden',
		});
		expect(styleOf(layers()[0])).toMatchObject({ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 });
		await screen.rerender(<Stack screen="b" style="ios" />);
		expect(layers()).toHaveLength(1);
		expect(screen.getByText('b')).toBeTruthy();
		expect(timing).not.toHaveBeenCalled();
		timing.mockRestore();
	});

	test('ios push: the new screen covers from the right over 350 ms; the old one stays mounted under it, hidden and untouchable, then goes', async () => {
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
			expect.objectContaining({ duration: 350, useNativeDriver: true }),
		);
		expect(mounts).toEqual({ a: 1, b: 1 }); // the leaving screen was not remounted
		await act(async () => jest.advanceTimersByTime(400));
		expect(layers()).toHaveLength(1);
		expect(text(layers()[0]!)).toBe('b');
		expect(mounts).toEqual({ a: 1, b: 1 }); // nor the new one when the run ends
		timing.mockRestore();
	});

	test('ios back: the leaving screen is drawn over the one it reveals, which starts 30 % to the left under a 0.1 veil', async () => {
		await render(<Stack screen="b" style="ios" />);
		await screen.rerender(<Stack screen="a" direction="back" style="ios" />);
		const [under, over] = layers();
		expect(text(under!)).toBe('a');
		expect(text(over!)).toBe('b');
		expect(over!.props.accessibilityElementsHidden).toBe(true);
		expect(styleOf(under).transform).toEqual([{ translateX: -0.3 * width }]);
		const veil = under!.children.at(-1) as Host;
		expect(styleOf(veil)).toMatchObject({ opacity: 0.1, position: 'absolute' });
		await act(async () => jest.advanceTimersByTime(400));
		expect(layers()).toHaveLength(1);
	});

	test('material push: 30 px shared axis over 300 ms, the old fades out in 90 ms, the new fades in 210 ms after it', async () => {
		const timing = jest.spyOn(Animated, 'timing');
		await render(<Stack screen="a" style="material" />);
		await screen.rerender(<Stack screen="b" direction="push" style="material" />);
		const [under, over] = layers();
		expect(styleOf(over)).toMatchObject({ opacity: 0, transform: [{ translateX: 30 }] });
		expect(styleOf(under)).toMatchObject({ opacity: 1, transform: [{ translateX: 0 }] });
		const configs = timing.mock.calls.map(([, config]) => config);
		expect(configs).toEqual(
			expect.arrayContaining([
				expect.objectContaining({ duration: 300 }),
				expect.objectContaining({ duration: 90, delay: 0 }),
				expect.objectContaining({ duration: 210, delay: 90 }),
			]),
		);
		await act(async () => jest.advanceTimersByTime(400));
		expect(layers()).toHaveLength(1);
		timing.mockRestore();
	});

	test('material back: mirrored, the revealed screen comes from 30 px to the left', async () => {
		await render(<Stack screen="b" style="material" />);
		await screen.rerender(<Stack screen="a" direction="back" style="material" />);
		const incoming = layers().find((layer) => text(layer) === 'a')!;
		expect(styleOf(incoming)).toMatchObject({ opacity: 0, transform: [{ translateX: -30 }] });
	});

	test('fade: Material fades through (0.92 scale); iPhone switches at once', async () => {
		await render(<Stack screen="a" style="material" />);
		await screen.rerender(<Stack screen="b" direction="fade" style="material" />);
		const incoming = layers().find((layer) => text(layer) === 'b')!;
		expect(styleOf(incoming)).toMatchObject({ opacity: 0, transform: [{ scale: 0.92 }] });
		await render(<Stack screen="a" style="ios" />);
		await screen.rerender(<Stack screen="b" direction="fade" style="ios" />);
		expect(layers()).toHaveLength(1);
	});

	test('style none and reduced motion: no slide, the screen swaps at once', async () => {
		await render(<Stack screen="a" style="none" />);
		await screen.rerender(<Stack screen="b" direction="push" style="none" />);
		expect(layers()).toHaveLength(1);
		await act(async () => setReduced(true));
		await render(<Stack screen="a" style="ios" />);
		await screen.rerender(<Stack screen="b" direction="push" style="ios" />);
		expect(layers()).toHaveLength(1);
		await act(async () => setReduced(false));
	});

	test('a change during a run: the new run starts from the screen on screen, nothing remounts', async () => {
		const Live = () => {
			const [name, setName] = useState('a');
			return (
				<View testID="w">
					<Text onPress={() => setName(name === 'a' ? 'b' : 'a')}>go</Text>
					<PageStack screen={name} direction="push" transitionStyle="ios">
						<Screen name={name} />
					</PageStack>
				</View>
			);
		};
		await render(<Live />);
		await fireEvent.press(screen.getByText('go'));
		// Still running: the second change lands mid-run (Jest's Animated does not keep real durations, so no clock here).
		await fireEvent.press(screen.getByText('go'));
		const stack = (screen.getByTestId('w') as unknown as Host).children[1] as Host;
		expect((stack.children as Host[]).map(text)).toEqual(['b', 'a']);
		await act(async () => jest.advanceTimersByTime(400));
		expect((stack.children as Host[]).map(text)).toEqual(['a']);
		expect(mounts).toEqual({ a: 1, b: 1 }); // the leaving a came back as the current screen, same instance
	});
});
