import { Children, isValidElement, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Easing, View } from 'react-native';

import { cn } from '../../lib/cn';
import { useDrag } from '../../lib/drag.native';
import { useReducedMotion } from '../../lib/reduced-motion.native';
import { publishTopLayer, useTopLayer } from '../../lib/top-layer.native';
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
	/** The chip at the bottom right; pressing it runs `onClick`, then the toast goes (no `onDismiss`, as sonner). */
	action?: { label: ReactNode; onClick: () => void };
	/** Called when it is sent away: a swipe or `toast.dismiss` (sonner's). */
	onDismiss?: (toast: { id: string | number }) => void;
	/** Called when its time ran out (sonner's). */
	onAutoClose?: (toast: { id: string | number }) => void;
};

type Id = string | number;
type Item = ToastData & { id: Id; type: ToastType; title: ReactNode; leaving: boolean };

// The one stack of the app (sonner's model: `toast()` works from anywhere, the `<Toaster />` draws it). The timers and
// the "has dropped in" marks live here too, not in the cards: a card is drawn again when the stack moves into a Sheet's
// window (lib/top-layer), and it must not restart its time or its entrance there.
let items: Item[] = [];
let counter = 0;
// What the mounted Toaster set: the default duration, and the labels the announcement starts with.
type ToasterConfig = { duration: number; labels?: ToasterBaseProps['labels'] };
const config: ToasterConfig = { duration: 4000 };
type Timer = { left: number; since: number; handle?: ReturnType<typeof setTimeout> };
const timers = new Map<Id, Timer>();
const entered = new Set<Id>();
// Toasts fired before any Toaster told its labels and duration.
const waiting = new Map<Id, Item>();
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

// What a screen reader can say of a title or description: its text and numbers (elements are skipped).
const text = (node: ReactNode) =>
	Children.toArray(node)
		.filter((child) => !isValidElement(child))
		.join('');

const stop = (id: Id) => {
	clearTimeout(timers.get(id)?.handle);
	timers.delete(id);
	waiting.delete(id);
};
const forget = (id: Id) => {
	stop(id);
	entered.delete(id);
};

/** Sends cards away; `reason` names the callback to call (none for an action, as sonner). */
const leave = (hit: (item: Item) => boolean, reason?: 'onDismiss' | 'onAutoClose') => {
	const going = items.filter((item) => hit(item) && !item.leaving);
	for (const item of going) {
		stop(item.id);
		if (reason) {
			item[reason]?.({ id: item.id });
		}
	}
	// With no Toaster mounted nothing would play the exit (and remove the card): it goes at once.
	if (listeners.size === 0) {
		for (const item of going) {
			forget(item.id);
		}
		emit(items.filter((item) => !going.includes(item)));
		return;
	}
	emit(items.map((item) => (going.includes(item) ? { ...item, leaving: true } : item)));
};

const run = (id: Id, timer: Timer) => {
	timer.since = Date.now();
	timer.handle = setTimeout(() => leave((item) => item.id === id, 'onAutoClose'), timer.left);
};
/** A held card waits: its time left is kept. */
const pause = (id: Id) => {
	const timer = timers.get(id);
	if (timer?.handle !== undefined) {
		clearTimeout(timer.handle);
		timer.handle = undefined;
		timer.left = Math.max(0, timer.left - (Date.now() - timer.since));
	}
};
/** Released, it goes on with the time it had left. */
const resume = (id: Id) => {
	const timer = timers.get(id);
	if (timer && timer.handle === undefined) {
		run(id, timer);
	}
};

const arm = (item: Item) => {
	const ms = item.duration ?? (item.type === 'loading' ? Infinity : config.duration);
	if (Number.isFinite(ms)) {
		const timer: Timer = { left: ms, since: 0 };
		timers.set(item.id, timer);
		run(item.id, timer);
	}
};
// Announced on arrival and when replaced in place (loading → success): the type's word, then the text.
const announce = (item: Item) =>
	AccessibilityInfo.announceForAccessibility(
		[config.labels?.[item.type], text(item.title), text(item.description)].filter(Boolean).join('. '),
	);

/** The mounted Toaster's labels and default duration; the toasts fired before it get them now. */
const configure = (duration: number, labels: ToasterBaseProps['labels']) => {
	config.duration = duration;
	config.labels = labels;
	for (const item of waiting.values()) {
		if (items.some((other) => other.id === item.id && !other.leaving)) {
			arm(item);
			announce(item);
		}
	}
	waiting.clear();
};
/** The Toaster went: toasts fired from now wait for the next one. */
const unconfigure = () => {
	config.labels = undefined;
};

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
		// A new toast, or one replaced in place (even while it was leaving), gets its whole time.
		stop(id);
		// Fired before the Toaster's first effect (a toast on app start): its word and its default time come once the
		// Toaster has told them (`configure`).
		if (config.labels) {
			arm(item);
			announce(item);
		} else {
			waiting.set(id, item);
		}
		return id;
	};
const remove = (id: Id) => {
	forget(id);
	emit(items.filter((item) => item.id !== id));
};

/**
 * Fires a toast, as sonner's `toast` on the web: `toast(title, { description, action, duration, id, onDismiss,
 * onAutoClose })`, a typed one with `toast.success` / `.error` / `.warning` / `.info` / `.loading`; `toast.dismiss(id)`
 * sends one away (all without id). Returns the id. ponytail: no `toast.custom` / `toast.promise`; add them when an app
 * needs them on native.
 */
export const toast = Object.assign(show('default'), {
	success: show('success'),
	error: show('error'),
	warning: show('warning'),
	info: show('info'),
	loading: show('loading'),
	dismiss: (id?: Id) => leave((item) => id === undefined || item.id === id, 'onDismiss'),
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
};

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

/** One card of the stack: drops in, stacks, swipes away (up or sideways), and waits while a finger holds it. */
const StackedToast = ({ item, slot, hidden, frontHeight, onFrontHeight, labels, now }: CardProps) => {
	const still = useReducedMotion();
	// Drawn again in another window (a Sheet opened): a card that already dropped in stays in place.
	const [shown] = useState(() => new Animated.Value(entered.has(item.id) ? 1 : 0));
	const [place] = useState(() => new Animated.Value(slot));
	const [dx] = useState(() => new Animated.Value(0));
	const [dy] = useState(() => new Animated.Value(0));
	const latest = useRef({ still, id: item.id });
	useEffect(() => {
		latest.current = { still, id: item.id };
	});

	// A card that goes while a finger holds it (drawn again in another window, or its Toaster unmounted) never gets
	// the release: its time goes on.
	useEffect(() => () => resume(latest.current.id), []);

	// Drop in from above the screen (a plain fade under reduced motion); again when fired anew during its exit.
	const wasLeaving = useRef(item.leaving);
	useEffect(() => {
		const { id } = latest.current;
		if (item.leaving) {
			wasLeaving.current = true;
			return;
		}
		if (entered.has(id) && !wasLeaving.current) {
			return;
		}
		wasLeaving.current = false;
		entered.add(id);
		const animation = Animated.timing(shown, {
			toValue: 1,
			duration: latest.current.still ? FADE_IN_MS : ENTER_MS,
			easing: enter,
			useNativeDriver: true,
		});
		animation.start();
		return () => animation.stop();
	}, [item.leaving, shown]);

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

	// A finger on the card holds it (its timer waits), still or moving; lifted, the time left runs on.
	const drag = useDrag({
		press: () => {
			pause(item.id);
			return true;
		},
		claim: (g) => {
			const ours = Math.max(Math.abs(g.dx), Math.abs(g.dy)) > TAP_SLOP;
			if (ours) {
				pause(item.id);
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
			const sideways = Math.abs(g.dx) > Math.abs(g.dy);
			const away = sideways ? Math.abs(g.dx) > SWIPE || Math.abs(g.vx) > FLING : g.dy < -SWIPE || g.vy < -FLING;
			if (!away) {
				resume(item.id);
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
			resume(item.id);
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
							leave((other) => other.id === item.id);
						}}
					>
						{item.action.label}
					</Toast.Action>
				)}
			</Toast>
		</Animated.View>
	);
};

type StackProps = Required<Pick<ToasterProps, 'labels' | 'containerAriaLabel' | 'theme' | 'visibleToasts'>> &
	Pick<ToasterProps, 'now' | 'className'>;

/** The drawn stack: in the app's root view, or in the topmost Sheet's window while one is open (lib/top-layer). */
const ToastStack = ({ labels, containerAriaLabel, now, theme, visibleToasts, className }: StackProps) => {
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
					/>
				))}
			</View>
		</View>
	);
};

/**
 * The stack of toasts, native: a system-notification look, the full width less 12 px a side, dropping in under the
 * status bar (the app's `SafeAreaProvider` gives the inset; 8 px below it). The newest is in front, `visibleToasts`
 * peek out behind it. A card goes on its timer, on a swipe up or sideways, or on its action; a finger on it holds its
 * time. Each is announced to the screen reader as it is fired. Render it once, last in the app's root view (it lies
 * over the screens, touch passes through around the cards). While a library Sheet is open the stack is drawn in the
 * sheet's window instead, so a toast fired from a sheet shows over it. The theme comes from `theme`, never the OS's.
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
	const top = useTopLayer(true);
	const stack = (
		<ToastStack
			labels={labels}
			containerAriaLabel={containerAriaLabel}
			now={now}
			theme={theme}
			visibleToasts={visibleToasts}
			className={className}
		/>
	);
	useEffect(() => {
		configure(duration, labels);
	}, [duration, labels]);
	useEffect(() => {
		publishTopLayer(stack);
	});
	useEffect(
		() => () => {
			publishTopLayer(null);
			unconfigure();
		},
		[],
	);
	return top ? stack : null;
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
