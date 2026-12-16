import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, BackHandler, Dimensions, Easing, Platform, Pressable, View } from 'react-native';

import { cn } from '../../lib/cn';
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

/**
 * The Android back button does what the arrow does, through the same guard: the newest mounted arrow answers it (React
 * Native calls the latest listener first) and the system never pops the app behind our navigation. iOS has no button.
 */
const useHardwareBack = (press: () => void) => {
	const latest = useRef(press);
	useEffect(() => {
		latest.current = press;
	});
	useEffect(() => {
		const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
			latest.current();
			return true;
		});
		return () => subscription.remove();
	}, []);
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
 * window is ignored. It only calls `onBack` (the app's navigation); the Android back button calls it too.
 */
const PageBackRoot = ({ label, onBack, className, children }: PageBackProps) => {
	// Lazy init: one guard per mounted arrow, never re-created on render.
	const [guard] = useState(() => createTapGuard());
	const press = () =>
		guard(() => {
			// A rejected navigation is the app's to report; the guard frees itself.
			Promise.resolve(onBack()).catch(() => undefined);
		});
	useHardwareBack(press);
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
	/** The current screen. On `back` it must render at once from the app's cache (its real content, not a skeleton). */
	children: ReactNode;
};

type Run = {
	leaving: { key: string; node: ReactNode };
	direction: Direction;
	style: Exclude<AppliedStyle, 'none'>;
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

/** The animations of a run, the web's keyframes one for one (`page-transition.css`). */
const animate = (run: Run) => {
	const timing = (value: Animated.Value, duration: number, easing: (t: number) => number, delay = 0) =>
		Animated.timing(value, { toValue: 1, duration, easing, delay, useNativeDriver: true });
	if (run.style === 'ios') {
		return Animated.parallel([timing(run.out, IOS.duration, IOS.easing), timing(run.in, IOS.duration, IOS.easing)]);
	}
	if (run.direction === 'fade') {
		// Fade through: out in 90 ms, then in (and scale up) in 210 ms on the emphasized curve.
		return Animated.parallel([
			timing(run.outFade, MATERIAL.fadeOut, linear),
			timing(run.inFade, MATERIAL.fadeIn, MATERIAL.easeIn, MATERIAL.fadeOut),
		]);
	}
	// Shared axis X: both slide 30 px over 300 ms, the outgoing fades out first (90 ms), the incoming in after it (210 ms).
	return Animated.parallel([
		timing(run.out, MATERIAL.duration, MATERIAL.easeOut),
		timing(run.in, MATERIAL.duration, MATERIAL.easeIn),
		timing(run.outFade, MATERIAL.fadeOut, linear),
		timing(run.inFade, MATERIAL.fadeIn, linear, MATERIAL.fadeOut),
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

/** The layers bottom to top: the current screen alone, or both, the leaving one over it on an iPhone back. */
const layerOrder = (incoming: ReactNode, leaving: ReactNode, leavingOnTop: boolean | undefined) => {
	if (!leaving) {
		return [incoming];
	}
	return leavingOnTop ? [incoming, leaving] : [leaving, incoming];
};

/**
 * The native screen change, the web's page transitions played with Animated: `ios` (cover from the right, the old
 * screen shifts 30 % and dims; back the reverse, the leaving screen drawn over the one it reveals), `material` (shared
 * axis X, fade through between sections), `none`. Reduced motion forces `none`; iOS has no fade (an instant switch).
 * The app keeps its own navigation and gives the screen's key and how it was reached; the stack only draws the change.
 * ponytail: two layers (the leaving screen and the current one), not a retained stack: a screen gone from the stack
 * remounts when the app comes back to it, so it renders from the app's cache (its real content, the web's rule) and the
 * app restores its scroll; move to a real stack navigator (react-native-screens) if screens must keep their own state.
 */
export const PageStack = ({ screen, direction, transitionStyle = 'auto', className, children }: PageStackProps) => {
	const reduced = useReducedMotion();
	const [width, setWidth] = useState(() => Dimensions.get('window').width);
	const [run, setRun] = useState<Run | null>(null);
	// The screen on screen and what it last drew: on a change of key it becomes the leaving layer. Kept in state, updated
	// during render (React re-renders at once with the same props, so it settles in one extra pass of this component).
	const [last, setLast] = useState({ key: screen, node: children });
	// A change of key is handled during render too: the leaving screen never unmounts, so it keeps its scroll and state
	// while it moves, and the new one never flashes in place.
	if (last.key === screen && last.node !== children) {
		setLast({ key: screen, node: children });
	}
	if (last.key !== screen) {
		setLast({ key: screen, node: children });
		const style = reduced ? 'none' : resolveTransitionStyle(transitionStyle);
		const plays = direction !== undefined && style !== 'none' && !(direction === 'fade' && style === 'ios');
		setRun(
			plays
				? {
						leaving: last,
						direction,
						style,
						out: new Animated.Value(0),
						in: new Animated.Value(0),
						outFade: new Animated.Value(0),
						inFade: new Animated.Value(0),
					}
				: null,
		);
	}
	useEffect(() => {
		if (!run) {
			return;
		}
		const animation = animate(run);
		animation.start(({ finished }) => {
			if (finished) {
				setRun((current) => (current === run ? null : current));
			}
		});
		return () => animation.stop();
	}, [run]);

	const frame = run && frames(run, width);
	// Animated.View takes no className: each layer is placed by style, its fill is on the View inside.
	const veil = frame?.veil && (
		<Animated.View pointerEvents="none" style={{ ...fill, opacity: frame.veil.opacity }}>
			<View className={pageStackNativeVeil} />
		</Animated.View>
	);
	// Always a keyed list: the current screen keeps its instance when a run starts or ends.
	const incoming = (
		<Animated.View key={screen} style={{ ...fill, ...frame?.incoming }}>
			<View className={pageStackNativeLayer}>{children}</View>
			{frame?.veil?.on === 'incoming' && veil}
		</Animated.View>
	);
	const leaving = run && frame && (
		<Animated.View
			key={run.leaving.key}
			accessibilityElementsHidden
			importantForAccessibility="no-hide-descendants"
			pointerEvents="none"
			style={{ ...fill, ...frame.leaving }}
		>
			<View className={pageStackNativeLayer}>{run.leaving.node}</View>
			{frame.veil?.on === 'leaving' && veil}
		</Animated.View>
	);
	return (
		<View className={cn(pageStackNative, className)} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
			{layerOrder(incoming, leaving, frame?.leavingOnTop)}
		</View>
	);
};
