import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, BackHandler, Dimensions, Easing, Keyboard, Platform, Pressable, View } from 'react-native';

import { cn } from '../../lib/cn';
import { CurrentScreen, useIsCurrentScreen } from '../../lib/current-screen.native';
import { useReducedMotion } from '../../lib/reduced-motion.native';
import { createTapGuard } from './page-transition.back';
import type { AppliedStyle, Direction, PageBackProps, TransitionStyle } from './page-transition.contract';
import { PageBackSkeleton } from './page-transition.skeleton.native';
import {
	pageBackNativeArrow,
	pageBackVariants,
	pageStackNative,
	pageStackNativeLayer,
	pageStackNativeVeil,
} from './page-transition.variants';

// Native: no document, no history, no View Transitions API. What carries over: the back arrow and its tap guard, the
// direction rules (`directionOf` / `transitionFor`, for an app that keeps its own places), the style names and the
// storage key (the app stores the setting: there is no localStorage). What is native: `PageStack`, the two styles
// played with Animated, and the Android back button mapped to the arrow.
export { createTapGuard } from './page-transition.back';
export * from './page-transition.contract';
export { defaultIsTopLevel, directionOf, transitionFor } from './page-transition.direction';
export { DEFAULT_STYLE, STORAGE_KEY, TRANSITION_STYLES } from './page-transition.style';

/** `auto` resolved by the platform: Android -> material, iOS (and anything else) -> ios; the web's rule, by `Platform.OS`. */
export const resolveTransitionStyle = (style: TransitionStyle): AppliedStyle => {
	if (style !== 'auto') {
		return style;
	}
	return Platform.OS === 'android' ? 'material' : 'ios';
};

export { useIsCurrentScreen } from '../../lib/current-screen.native';

/**
 * The Android back button does what the arrow does, through the same guard. Only the arrow of the current screen
 * listens (a hidden earlier screen or the leaving one does not); React Native calls the newest listener first
 * (`BackHandler.android.js`: « called in reverse order »), and ours returns true, so the system never pops the app
 * behind our navigation. iOS has no button.
 */
const useHardwareBack = (press: () => void, current: boolean) => {
	const latest = useRef(press);
	useEffect(() => {
		latest.current = press;
	});
	useEffect(() => {
		if (!current) {
			return;
		}
		const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
			latest.current();
			return true;
		});
		return () => subscription.remove();
	}, [current]);
};

/** Tabler's arrow-left, drawn (no svg on native): a 14 px shaft and a chevron of two borders, in the arrow's colour. */
const Arrow = () => (
	<View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" className={pageBackNativeArrow.box}>
		<View className={pageBackNativeArrow.shaft} />
		<View className={pageBackNativeArrow.head} />
	</View>
);

/**
 * A screen's back arrow, in its top bar: a 44 px button announced with its label. Guarded: a second tap inside the
 * window is ignored. It only calls `onBack` (the app's navigation); the Android back button calls it too, but only for
 * the arrow of the current screen: inside a `PageStack` the earlier screens stay mounted (hidden) with their arrows,
 * and those never answer.
 */
const PageBackRoot = ({ label, onBack, className, children }: PageBackProps) => {
	// Lazy init: one guard per mounted arrow, never re-created on render.
	const [guard] = useState(() => createTapGuard());
	const current = useIsCurrentScreen();
	const press = () =>
		guard(() => {
			// A throw or a rejection is the app's to report: neither escapes the press, the guard frees itself.
			new Promise<void>((resolve) => resolve(onBack())).catch(() => undefined);
		});
	useHardwareBack(press, current);
	return (
		<Pressable
			accessibilityRole="button"
			accessibilityLabel={label}
			onPress={press}
			className={cn(pageBackVariants(), 'active:bg-muted', className)}
		>
			{children ?? <Arrow />}
		</Pressable>
	);
};

/** `PageBack.Skeleton`: the arrow's silhouette, one hidden bone. */
export const PageBack = Object.assign(PageBackRoot, { Skeleton: PageBackSkeleton });

/** The motion tokens of `page-transition.css`, as numbers: the web's `--radan-ui-page-*` defaults. */
const IOS = { duration: 350, easing: Easing.bezier(0.32, 0.72, 0, 1) };
const MATERIAL = {
	duration: 300,
	easeIn: Easing.bezier(0.05, 0.7, 0.1, 1),
	easeOut: Easing.bezier(0.3, 0, 0.8, 0.15),
	fadeOut: 90,
	fadeIn: 210,
};
const linear = (t: number) => t;

export type PageStackProps = {
	/** The current screen's key: a change of key is a screen change. */
	screen: string;
	/**
	 * How the current screen was reached, from the app's own navigation (`directionOf` can compute it): `push`, `back`,
	 * `fade` (between two top-level sections), or undefined for none (first screen, a replace).
	 */
	direction?: Direction;
	/** The device's setting (the app stores it under `STORAGE_KEY`); `auto` by default. */
	transitionStyle?: TransitionStyle;
	className?: string;
	/** The current screen. A back to a kept screen shows it as it was left; past the 5 kept, it must render at once from the app's cache (its real content, not a skeleton). */
	children: ReactNode;
};

type Entry = { key: string; node: ReactNode };

type Run = {
	/** The screen on screen when the run started, and the one it went to: the run's geometry (`leaving`, `incoming`). */
	from: string;
	to: string;
	direction: Direction;
	style: Exclude<AppliedStyle, 'none'>;
	/** Played back to 0: the change was undone mid-run (a push interrupted by a back), `from` is on screen again. */
	reversed: boolean;
	// Outgoing and incoming motion, outgoing and incoming opacity: each 0 -> 1 over its own curve.
	out: Animated.Value;
	in: Animated.Value;
	outFade: Animated.Value;
	inFade: Animated.Value;
};

// Each layer fills the stack (inline: Animated.View takes no className).
const fill = { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 } as const;

const range = (value: Animated.Value, from: number, to: number) =>
	value.interpolate({ inputRange: [0, 1], outputRange: [from, to] });

/**
 * The animations of a run, the web's keyframes one for one (`page-transition.css`). Reversed, the same values go back
 * to 0 from wherever they are: the screens retrace their path, no jump; the fades swap order (the incoming screen
 * fades out first, the outgoing one comes back after it), as a back does.
 */
const animate = (run: Run) => {
	const toValue = run.reversed ? 0 : 1;
	const timing = (value: Animated.Value, duration: number, easing: (t: number) => number, delay = 0) =>
		Animated.timing(value, { toValue, duration, easing, delay, useNativeDriver: true });
	if (run.style === 'ios') {
		return Animated.parallel([timing(run.out, IOS.duration, IOS.easing), timing(run.in, IOS.duration, IOS.easing)]);
	}
	// The fade that plays first (90 ms) and the one after it (210 ms, delayed by the first).
	const [first, second] = run.reversed ? [run.inFade, run.outFade] : [run.outFade, run.inFade];
	if (run.direction === 'fade') {
		// Fade through: out in 90 ms, then in (and scale up) in 210 ms on the emphasized curve.
		return Animated.parallel([
			timing(first, MATERIAL.fadeOut, linear),
			timing(second, MATERIAL.fadeIn, MATERIAL.easeIn, MATERIAL.fadeOut),
		]);
	}
	// Shared axis X: both slide 30 px over 300 ms, the outgoing fades out first (90 ms), the incoming in after it (210 ms).
	return Animated.parallel([
		timing(run.out, MATERIAL.duration, MATERIAL.easeOut),
		timing(run.in, MATERIAL.duration, MATERIAL.easeIn),
		timing(first, MATERIAL.fadeOut, linear),
		timing(second, MATERIAL.fadeIn, linear, MATERIAL.fadeOut),
	]);
};

/** Where each layer is drawn during a run: the transform and opacity of the leaving and the incoming screen, and the veil. */
const frames = (run: Run, width: number) => {
	const sign = run.direction === 'back' ? -1 : 1;
	if (run.style === 'ios') {
		// Push: the new one covers from the right, the old shifts 30 % left and dims. Back: the exact reverse.
		if (run.direction === 'back') {
			return {
				leaving: { transform: [{ translateX: range(run.out, 0, width) }] },
				incoming: { transform: [{ translateX: range(run.in, -0.3 * width, 0) }] },
				veil: { on: 'incoming' as const, opacity: range(run.in, 0.1, 0) },
				leavingOnTop: true,
			};
		}
		return {
			leaving: { transform: [{ translateX: range(run.out, 0, -0.3 * width) }] },
			incoming: { transform: [{ translateX: range(run.in, width, 0) }] },
			veil: { on: 'leaving' as const, opacity: range(run.out, 0, 0.1) },
			leavingOnTop: false,
		};
	}
	if (run.direction === 'fade') {
		return {
			leaving: { opacity: range(run.outFade, 1, 0) },
			incoming: { opacity: run.inFade, transform: [{ scale: range(run.inFade, 0.92, 1) }] },
			leavingOnTop: false,
		};
	}
	return {
		leaving: { opacity: range(run.outFade, 1, 0), transform: [{ translateX: range(run.out, 0, -30 * sign) }] },
		incoming: { opacity: run.inFade, transform: [{ translateX: range(run.in, 30 * sign, 0) }] },
		leavingOnTop: false,
	};
};

/** A screen's part in the run: the one it leaves, the one it goes to, or none (kept, not drawn). */
const roleIn = (run: Run | null, key: string) => {
	if (run?.from === key) {
		return 'leaving' as const;
	}
	return run?.to === key ? ('incoming' as const) : undefined;
};

/** How many screens the stack keeps mounted, the current one included. */
const KEPT = 5;

/** The kept screens with the current one last (most recent last), at most `KEPT`. */
const keep = (entries: Entry[], current: Entry) =>
	[...entries.filter((entry) => entry.key !== current.key), current].slice(-KEPT);

/**
 * The screen a finished run leaves behind for good: the one gone back from. A run that ended where it started (reversed)
 * drops its `to` when it was a push (the push was undone), nothing otherwise.
 */
const poppedBy = (run: Run) => {
	if (run.reversed) {
		return run.direction === 'back' ? undefined : run.to;
	}
	return run.direction === 'back' ? run.from : undefined;
};

/**
 * The native screen change, the web's page transitions played with Animated: `ios` (cover from the right, the old
 * screen shifts 30 % and dims; back the reverse, the leaving screen drawn over the one it reveals), `material` (shared
 * axis X, fade through between sections), `none`. Reduced motion forces `none`; iOS has no fade (an instant switch).
 * The app keeps its own navigation and gives the screen's key and how it was reached; the stack only draws the change.
 *
 * The keyboard is dismissed on every screen change, and a `Sheet` of a screen that is not current hides (its Modal is a
 * window over every screen). Earlier screens stay mounted, hidden (transparent, untouchable, out of the screen reader), so a back reveals the
 * screen as it was left: its real content, its scroll and its state. A screen gone back from is dropped once its exit
 * has played (opening it again starts it fresh). A change during a run that undoes it (a back during a push) plays the
 * same run back from where it is. ponytail: at most `KEPT` (5) screens kept, all rendered; past that the oldest
 * remounts on its way back (from the app's cache, its scroll lost). A deeper stack or frozen hidden screens is
 * react-native-screens' job (a native stack navigator).
 */
export const PageStack = ({ screen, direction, transitionStyle = 'auto', className, children }: PageStackProps) => {
	const reduced = useReducedMotion();
	const [width, setWidth] = useState(() => Dimensions.get('window').width);
	// The kept screens and what each last drew; the current one is drawn from `children`, never from here.
	const [entries, setEntries] = useState<Entry[]>([]);
	const [run, setRun] = useState<Run | null>(null);
	// What the last commit showed, and the run in flight: read and written by the effects only.
	const shown = useRef(screen);
	const playing = useRef<{ run: Run; animation: Animated.CompositeAnimation } | null>(null);

	// After each commit: the current screen's last drawing is what it shows once it is no longer current.
	// It is a memory of past renders (what a screen drew when it was current), so it is written after the commit, never
	// read from a ref or set during render; an unchanged drawing bails out (same array), so it settles in one pass.
	useLayoutEffect(() => {
		// oxlint-disable-next-line react/set-state-in-effect -- the history of past renders cannot be derived during render
		setEntries((previous) => {
			const last = previous.at(-1);
			if (last?.key === screen && last.node === children) {
				return previous;
			}
			return keep(previous, { key: screen, node: children });
		});
	}, [screen, children]);

	// Before paint, on a change of screen: start the run, undo the one in flight, or swap at once.
	useLayoutEffect(() => {
		const from = shown.current;
		if (from === screen) {
			return;
		}
		shown.current = screen;
		// The keyboard is the system's, over every screen: a field of the screen left must not keep it over the new one.
		Keyboard.dismiss();
		const drop = (key: string | undefined) =>
			key !== undefined && key !== screen && setEntries((previous) => previous.filter((entry) => entry.key !== key));
		const start = (next: Run) => {
			const animation = animate(next);
			playing.current = { run: next, animation };
			setRun(next);
			animation.start(({ finished }) => {
				if (finished && playing.current?.run === next) {
					playing.current = null;
					setRun(null);
					drop(poppedBy(next));
				}
			});
		};
		const previous = playing.current;
		if (previous) {
			previous.animation.stop();
			playing.current = null;
			const back = previous.run.reversed ? previous.run.to : previous.run.from;
			// Undone mid-run (a back during a push, or the push again): the same screens retrace their path from here.
			if (screen === back) {
				start({ ...previous.run, reversed: !previous.run.reversed });
				return;
			}
			drop(poppedBy(previous.run));
		}
		const style = reduced ? 'none' : resolveTransitionStyle(transitionStyle);
		if (direction === undefined || style === 'none' || (direction === 'fade' && style === 'ios')) {
			// oxlint-disable-next-line react/set-state-in-effect -- the run in flight (stopped above) is cleared before paint
			setRun(null);
			if (direction === 'back') {
				drop(from);
			}
			return;
		}
		start({
			from,
			to: screen,
			direction,
			style,
			reversed: false,
			out: new Animated.Value(0),
			in: new Animated.Value(0),
			outFade: new Animated.Value(0),
			inFade: new Animated.Value(0),
		});
	}, [screen, direction, transitionStyle, reduced]);

	useEffect(() => () => playing.current?.animation.stop(), []);

	const frame = run && frames(run, width);
	// Animated.View takes no className: each layer is placed by style, its fill is on the View inside.
	const veil = frame?.veil && (
		<Animated.View pointerEvents="none" style={{ ...fill, opacity: frame.veil.opacity }}>
			<View className={pageStackNativeVeil} />
		</Animated.View>
	);
	const layer = (key: string, node: ReactNode) => {
		const current = key === screen;
		const role = roleIn(run, key);
		// Not drawn: kept, transparent and inert (its native views and scroll stay).
		const style = role && frame ? frame[role] : { opacity: current ? 1 : 0 };
		return (
			<Animated.View
				key={key}
				accessibilityElementsHidden={!current}
				importantForAccessibility={current ? 'auto' : 'no-hide-descendants'}
				pointerEvents={current ? 'auto' : 'none'}
				style={{ ...fill, ...style }}
			>
				<CurrentScreen value={current}>
					<View className={pageStackNativeLayer}>{node}</View>
				</CurrentScreen>
				{role && frame?.veil?.on === role && veil}
			</Animated.View>
		);
	};
	// Bottom to top: the hidden screens, then the run's two (the leaving one over on an iPhone back), else the current.
	const moving = run ? [run.from, run.to] : [screen];
	const top = run && frame?.leavingOnTop ? [run.to, run.from] : moving;
	const nodes = new Map([...entries.map((entry) => [entry.key, entry.node] as const), [screen, children]]);
	const order = [...[...nodes.keys()].filter((key) => !moving.includes(key)), ...top.filter((key) => nodes.has(key))];
	return (
		<View className={cn(pageStackNative, className)} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
			{order.map((key) => layer(key, nodes.get(key)))}
		</View>
	);
};
