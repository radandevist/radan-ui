import { Children, isValidElement, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Easing, View } from 'react-native';

import { cn } from '../../lib/cn';
import { useDrag } from '../../lib/drag.native';
import { useReducedMotion } from '../../lib/reduced-motion.native';
import {
	ToastAction,
	ToastContent,
	ToastDescription,
	ToastIcon,
	ToastLabel,
	ToastRoot,
	ToastTime,
	ToastTitle,
} from './toast.card.native';
import type { ToasterBaseProps, ToastType } from './toast.contract';
import {
	ToastActionSkeleton,
	ToastContentSkeleton,
	ToastDescriptionSkeleton,
	ToastIconSkeleton,
	ToastLabelSkeleton,
	ToastSkeleton,
	ToastTimeSkeleton,
	ToastTitleSkeleton,
} from './toast.skeleton.native';

/** The native `<Toaster />`: the shared props, then the time a toast stays and how many show in the stack. */
export type ToasterProps = ToasterBaseProps & {
	/** How long a toast stays, in ms (sonner's default, 4000). A `loading` toast stays until it is replaced or dismissed. */
	duration?: number;
	/** How many toasts the stack shows at once (sonner's default, 3); the next comes forward when one goes. */
	visibleToasts?: number;
	/** Classes for the stack's frame (under the status bar, 12 px from the sides). */
	className?: string;
};

/** What a toast carries besides its title: sonner's options, the subset a native card draws. */
export type ToastData = {
	/** Reuse an id to replace that toast in place (a `loading` toast that turns into `success`). */
	id?: string | number;
	description?: ReactNode;
	/** This toast's own duration in ms; `Infinity` keeps it until dismissed. */
	duration?: number;
	/** The chip at the bottom right; pressing it runs `onClick`, then the toast goes. */
	action?: { label: ReactNode; onClick: () => void };
};

type Item = ToastData & { id: string | number; type: ToastType; title: ReactNode; leaving: boolean };

// The one stack of the app (sonner's model: `toast()` works from anywhere, the `<Toaster />` draws it).
let items: Item[] = [];
let counter = 0;
const listeners = new Set<() => void>();
const emit = (next: Item[]) => {
	items = next;
	for (const listener of listeners) {
		listener();
	}
};
const subscribe = (listener: () => void) => {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
};
const snapshot = () => items;

const show =
	(type: ToastType) =>
	(title: ReactNode, data: ToastData = {}) => {
		const id = data.id ?? ++counter;
		const item: Item = { ...data, id, type, title, leaving: false };
		emit(
			items.some((other) => other.id === id)
				? items.map((other) => (other.id === id ? item : other))
				: [item, ...items],
		);
		return id;
	};
const remove = (id: string | number) => emit(items.filter((item) => item.id !== id));

/**
 * Fires a toast, as sonner's `toast` on the web: `toast(title, { description, action, duration, id })`, a typed one with
 * `toast.success` / `.error` / `.warning` / `.info` / `.loading`; `toast.dismiss(id)` sends one away (all without id).
 * Returns the id. ponytail: no `toast.custom` / `toast.promise`; add them when an app needs them on native.
 */
export const toast = Object.assign(show('default'), {
	success: show('success'),
	error: show('error'),
	warning: show('warning'),
	info: show('info'),
	loading: show('loading'),
	// With no Toaster mounted nothing would play the exit (and remove the card): it goes at once.
	dismiss: (id?: string | number) => {
		const hit = (item: Item) => id === undefined || item.id === id;
		emit(
			listeners.size === 0
				? items.filter((item) => !hit(item))
				: items.map((item) => (hit(item) ? { ...item, leaving: true } : item)),
		);
	},
});

// Sonner's numbers: 14 px between stacked cards, each one behind 5 % smaller; a swipe past 45 px or a fling dismisses.
const GAP = 14;
const SHRINK = 0.05;
const SWIPE = 45;
const FLING = 0.11;
const TAP_SLOP = 4;
const ENTER_MS = 400;
const EXIT_MS = 200;
const FADE_IN_MS = 120;
const FADE_OUT_MS = 100;
// How far above its place a card starts: over the status bar, out of sight.
const DROP = 140;
const enter = Easing.bezier(0.22, 1, 0.36, 1);
const exit = Easing.bezier(0.4, 0, 1, 1);

type CardProps = {
	item: Item;
	slot: number;
	hidden: boolean;
	frontHeight: number;
	onFrontHeight: (height: number) => void;
	labels: ToasterBaseProps['labels'];
	now?: string;
	duration: number;
};

// What a screen reader can say of a title or description: its text and numbers (elements are skipped).
const text = (node: ReactNode) =>
	Children.toArray(node)
		.filter((child) => !isValidElement(child))
		.join('');

/** A swipe released short of the threshold: the card springs back, at once under reduced motion. */
const springBack = (dx: Animated.Value, dy: Animated.Value, still: boolean) => {
	if (still) {
		dx.setValue(0);
		dy.setValue(0);
		return;
	}
	Animated.parallel([
		Animated.timing(dx, { toValue: 0, duration: EXIT_MS, easing: enter, useNativeDriver: true }),
		Animated.timing(dy, { toValue: 0, duration: EXIT_MS, easing: enter, useNativeDriver: true }),
	]).start();
};

/** One card of the stack: drops in, stacks, swipes away (up or sideways), times out, and announces itself. */
const StackedToast = ({ item, slot, hidden, frontHeight, onFrontHeight, labels, now, duration }: CardProps) => {
	const still = useReducedMotion();
	const [shown] = useState(() => new Animated.Value(0));
	const [place] = useState(() => new Animated.Value(slot));
	const [dx] = useState(() => new Animated.Value(0));
	const [dy] = useState(() => new Animated.Value(0));
	const latest = useRef({ still, id: item.id });
	useEffect(() => {
		latest.current = { still, id: item.id };
	});

	// Announced on arrival, and again when replaced in place (loading → success): the type's word, then the text.
	const spoken = [labels[item.type], text(item.title), text(item.description)].filter(Boolean).join('. ');
	useEffect(() => {
		AccessibilityInfo.announceForAccessibility(spoken);
	}, [spoken]);

	// Drop in from above the screen (a plain fade under reduced motion).
	useEffect(() => {
		const animation = Animated.timing(shown, {
			toValue: 1,
			duration: latest.current.still ? FADE_IN_MS : ENTER_MS,
			easing: enter,
			useNativeDriver: true,
		});
		animation.start();
		return () => animation.stop();
	}, [shown]);

	// A card moving in the stack glides to its new slot (at once under reduced motion); a mount moves nothing.
	const placed = useRef(slot);
	useEffect(() => {
		if (placed.current === slot) {
			return;
		}
		placed.current = slot;
		if (latest.current.still) {
			place.setValue(slot);
			return;
		}
		const animation = Animated.timing(place, {
			toValue: slot,
			duration: ENTER_MS,
			easing: enter,
			useNativeDriver: true,
		});
		animation.start();
		return () => animation.stop();
	}, [place, slot]);

	// Leaving: out the way it was swiped, else up and out; a fade under reduced motion. Then it leaves the store.
	useEffect(() => {
		if (!item.leaving) {
			return;
		}
		const animation = latest.current.still
			? Animated.timing(shown, { toValue: 0, duration: FADE_OUT_MS, useNativeDriver: true })
			: Animated.timing(shown, { toValue: 0, duration: EXIT_MS, easing: exit, useNativeDriver: true });
		animation.start(({ finished }) => {
			if (finished) {
				remove(latest.current.id);
			}
		});
		return () => animation.stop();
	}, [item.leaving, shown]);

	// The timer: a `loading` card or an `Infinity` one stays; a held card waits (the timer starts again on release).
	const ms = item.duration ?? (item.type === 'loading' ? Infinity : duration);
	const [held, setHeld] = useState(false);
	useEffect(() => {
		if (item.leaving || held || !Number.isFinite(ms)) {
			return;
		}
		const timer = setTimeout(() => toast.dismiss(item.id), ms);
		return () => clearTimeout(timer);
		// `item` is a new object when replaced in place (`id` reused): the replacement gets its whole time.
	}, [item, held, ms]);

	const drag = useDrag({
		claim: (g) => {
			const ours = Math.max(Math.abs(g.dx), Math.abs(g.dy)) > TAP_SLOP;
			if (ours) {
				setHeld(true);
			}
			return ours;
		},
		move: (g) => {
			// Sideways follows the finger; up follows it; down barely moves (nothing is below to reveal).
			if (Math.abs(g.dx) > Math.abs(g.dy)) {
				dx.setValue(g.dx);
				dy.setValue(0);
			} else {
				dx.setValue(0);
				dy.setValue(g.dy < 0 ? g.dy : g.dy / 6);
			}
		},
		release: (g) => {
			setHeld(false);
			const sideways = Math.abs(g.dx) > Math.abs(g.dy);
			const away = sideways ? Math.abs(g.dx) > SWIPE || Math.abs(g.vx) > FLING : g.dy < -SWIPE || g.vy < -FLING;
			if (!away) {
				springBack(dx, dy, still);
				return;
			}
			if (!still) {
				const value = sideways ? dx : dy;
				const to = sideways ? Math.sign(g.dx) * 500 : -DROP;
				Animated.timing(value, { toValue: to, duration: EXIT_MS, easing: exit, useNativeDriver: true }).start();
			}
			toast.dismiss(item.id);
		},
		cancel: () => {
			setHeld(false);
			springBack(dx, dy, still);
		},
	});
	// The front card is in the flow (it gives the stack its height); the others and a leaving card lie over it.
	const front = slot === 0 && !item.leaving;
	const translateY = Animated.add(
		Animated.add(
			place.interpolate({ inputRange: [0, 1], outputRange: [0, GAP], extrapolate: 'extend' }),
			shown.interpolate({ inputRange: [0, 1], outputRange: [still ? 0 : -DROP, 0] }),
		),
		dy,
	);
	return (
		<Animated.View
			{...(front ? drag : {})}
			accessibilityElementsHidden={!front}
			importantForAccessibility={front ? 'auto' : 'no-hide-descendants'}
			pointerEvents={front ? 'auto' : 'none'}
			onLayout={front ? (event) => onFrontHeight(event.nativeEvent.layout.height) : undefined}
			style={{
				position: front ? 'relative' : 'absolute',
				left: 0,
				right: 0,
				top: 0,
				// A card behind takes the front's height, so its bottom edge peeks out under the front card.
				height: front || frontHeight === 0 ? undefined : frontHeight,
				zIndex: 100 - slot,
				opacity: hidden ? 0 : shown,
				transformOrigin: 'bottom',
				transform: [
					{ translateY },
					{ translateX: dx },
					{ scale: place.interpolate({ inputRange: [0, 1], outputRange: [1, 1 - SHRINK], extrapolate: 'extend' }) },
				],
			}}
		>
			<Toast type={item.type} className="max-w-[560px] self-center">
				{item.type !== 'default' && <Toast.Icon />}
				<Toast.Content>
					<Toast.Label>{labels[item.type]}</Toast.Label>
					<Toast.Title>{item.title}</Toast.Title>
					{item.description !== undefined && <Toast.Description>{item.description}</Toast.Description>}
				</Toast.Content>
				{now !== undefined && <Toast.Time>{now}</Toast.Time>}
				{item.action && (
					<Toast.Action
						onPress={() => {
							item.action?.onClick();
							toast.dismiss(item.id);
						}}
					>
						{item.action.label}
					</Toast.Action>
				)}
			</Toast>
		</Animated.View>
	);
};

/**
 * The stack of toasts, native: a system-notification look, the full width less 12 px a side, dropping in under the
 * status bar (the app's `SafeAreaProvider` gives the inset; 8 px below it). The newest is in front, `visibleToasts`
 * peek out behind it. A card goes on its timer, on a swipe up or sideways, or on its action. Each is announced to the
 * screen reader as it arrives. Render it once, last in the app's root view (it lies over the screens, touch passes
 * through around the cards). The theme comes from `theme`, never the OS's.
 */
export const Toaster = ({
	labels,
	containerAriaLabel,
	now,
	theme = 'light',
	duration = 4000,
	visibleToasts = 3,
	className,
}: ToasterProps) => {
	const all = useSyncExternalStore(subscribe, snapshot, snapshot);
	const [frontHeight, setFrontHeight] = useState(0);
	// The slots count the staying cards only; a leaving card keeps the slot of the card before it until it is gone.
	// ponytail: O(n²) over a handful of toasts.
	const cards = all.map((item, index) => {
		const before = all.slice(0, index).filter((other) => !other.leaving).length;
		return { item, slot: item.leaving ? Math.max(0, before - 1) : before };
	});
	return (
		<View
			pointerEvents="box-none"
			accessibilityLabel={containerAriaLabel}
			className={cn(
				// Without the app's SafeAreaProvider the calc() does not resolve: `py-2` leaves the 8 px.
				'absolute inset-x-0 top-0 z-50 px-3 py-2 pt-[calc(env(safe-area-inset-top,0px)+8px)]',
				theme === 'dark' && 'dark',
				className,
			)}
		>
			<View pointerEvents="box-none">
				{cards.map(({ item, slot }) => (
					<StackedToast
						key={item.id}
						item={item}
						slot={slot}
						hidden={slot >= visibleToasts}
						frontHeight={frontHeight}
						onFrontHeight={setFrontHeight}
						labels={labels}
						now={now}
						duration={duration}
					/>
				))}
			</View>
		</View>
	);
};

/**
 * The toast card, presentational: `Toast` is the surface, `Toast.Icon` the tile, `Toast.Content` the text column
 * (`Toast.Label`, `Toast.Title`, `Toast.Description`), `Toast.Time` the corner time, `Toast.Action` the chip. The
 * `Toaster` draws its toasts with these same parts. Each part carries its skeleton.
 */
export const Toast = Object.assign(ToastRoot, {
	Icon: Object.assign(ToastIcon, { Skeleton: ToastIconSkeleton }),
	Content: Object.assign(ToastContent, { Skeleton: ToastContentSkeleton }),
	Label: Object.assign(ToastLabel, { Skeleton: ToastLabelSkeleton }),
	Title: Object.assign(ToastTitle, { Skeleton: ToastTitleSkeleton }),
	Description: Object.assign(ToastDescription, { Skeleton: ToastDescriptionSkeleton }),
	Time: Object.assign(ToastTime, { Skeleton: ToastTimeSkeleton }),
	Action: Object.assign(ToastAction, { Skeleton: ToastActionSkeleton }),
	Skeleton: ToastSkeleton,
});

export type { ToastActionNativeProps } from './toast.card.native';
export type {
	ToasterBaseProps,
	ToasterLabels,
	ToastPartProps,
	ToastProps,
	ToastSkeletonProps,
	ToastType,
} from './toast.contract';
