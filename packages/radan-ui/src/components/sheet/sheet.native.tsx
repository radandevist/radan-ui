/* oxlint-disable react-doctor/no-multi-component-file -- compound component: its parts live beside the root (docs/rules/composition.md) */
import {
	Children,
	cloneElement,
	createContext,
	isValidElement,
	use,
	useEffect,
	useRef,
	useState,
	type ReactElement,
	type ReactNode,
} from 'react';
// react-doctor-disable-next-line react-doctor/rn-prefer-reanimated -- Animated runs on the native driver (`useNativeDriver`); Reanimated would be a new peer dependency for every app
import { Animated, Easing, Modal, Pressable, ScrollView, Text, View } from 'react-native';

import { cn } from '../../lib/cn';
import { useIsCurrentScreen } from '../../lib/current-screen.native';
import { useDrag } from '../../lib/drag.native';
import { useReducedMotion } from '../../lib/reduced-motion.native';
import { TopLayer } from '../../lib/top-layer.native';
import type {
	SheetCloseProps,
	SheetContentNativeOnlyProps,
	SheetContentProps,
	SheetDescriptionProps,
	SheetHeaderProps,
	SheetProps,
	SheetTitleProps,
	SheetTriggerNativeOnlyProps,
	SheetTriggerProps,
} from './sheet.contract';
import { shouldDismiss } from './sheet.drag';
import {
	sheetHandle,
	sheetNativeBackdrop,
	sheetNativeClose,
	sheetNativeCrossStroke,
	sheetNativeGrab,
	sheetNativeScroll,
	sheetNativeSubtitle,
	sheetNativeSurface,
	sheetNativeTitle,
	sheetNativeTitleZone,
} from './sheet.variants';

// The web's durations and curves (sheet.variants / sheet.drag): enter 320 ms, exit 200 ms, snap back 250 ms; under
// reduced motion a plain fade, 120 ms in and 100 ms out (the web's `motion-reduce:` classes).
const ENTER_MS = 320;
const EXIT_MS = 200;
const SNAP_MS = 250;
const FADE_IN_MS = 120;
const FADE_OUT_MS = 100;
const enter = Easing.bezier(0.22, 1, 0.36, 1);
const exit = Easing.bezier(0.4, 0, 1, 1);
// A drag is claimed once it leaves the tap slop mostly vertically, so a tap keeps its press (the web's TAP_SLOP).
const TAP_SLOP = 4;
const OFFSCREEN = 10_000;

/** The surface up and the backdrop in: 320 ms on the enter curve from where it is, a 120 ms fade under reduced motion. */
const rise = (y: Animated.Value, fade: Animated.Value, still: boolean) => {
	if (still) {
		y.setValue(0);
		Animated.timing(fade, { toValue: 1, duration: FADE_IN_MS, useNativeDriver: true }).start();
		return;
	}
	Animated.parallel([
		Animated.timing(y, { toValue: 0, duration: ENTER_MS, easing: enter, useNativeDriver: true }),
		Animated.timing(fade, { toValue: 1, duration: ENTER_MS, easing: enter, useNativeDriver: true }),
	]).start();
};

/** A drag released short of the threshold: back up in 250 ms, at once under reduced motion. */
const snapBack = (y: Animated.Value, fade: Animated.Value, still: boolean) => {
	if (still) {
		y.setValue(0);
		fade.setValue(1);
		return;
	}
	Animated.parallel([
		Animated.timing(y, { toValue: 0, duration: SNAP_MS, easing: enter, useNativeDriver: true }),
		Animated.timing(fade, { toValue: 1, duration: SNAP_MS, easing: enter, useNativeDriver: true }),
	]).start();
};

// Whether `Content` placed this `Sheet.Header` in its fixed top, and whether a part sits inside a placed header (its drag
// zone is the header's, taken at the down: the part adds none of its own).
const PlacedHeader = createContext(false);
const InHeader = createContext(false);
// Shared with the native build, whose React Native types have no Node `process`; Metro and Vite both inline NODE_ENV.
declare const process: { env: { NODE_ENV?: string } };
const warn = (message: string) => {
	if (process.env.NODE_ENV !== 'production') {
		// oxlint-disable-next-line house/no-console-in-source -- a dev-only diagnostic: the library has no logger
		console.warn(`[radan-ui] Sheet: ${message}`);
	}
};

type SheetState = { open: boolean; setOpen: (open: boolean) => void };
const SheetContext = createContext<SheetState>({ open: false, setOpen: () => {} });
// The drag zones' handlers and the `title` a bare `Title` draws (the web's SheetPartsContext).
const PartsContext = createContext<{ handlers: object; title: string; close: () => void }>({
	handlers: {},
	title: '',
	close: () => {},
});

/**
 * The web's `maxHeight` is a CSS length: `vh` and `%` are shares of the window (the Modal fills it), `px` or a bare
 * number are points. ponytail: these three units only; anything else falls back to the default 80 %.
 */
const toMaxHeight = (value: string): number | `${number}%` => {
	const match = /^(\d+(?:\.\d+)?)(vh|%|px)?$/.exec(value.trim());
	if (!match) {
		return '80%';
	}
	const amount = Number(match[1]);
	return match[2] === 'vh' || match[2] === '%' ? `${amount}%` : amount;
};

/**
 * A bottom sheet, native: a transparent Modal over the screen, the surface rising from the bottom. Controlled:
 * `open` / `onOpenChange`. Compose `Sheet.Trigger` (optional) and `Sheet.Content` (`Title`, `Description`, then
 * anything; `Sheet.Header` holds the title row). Swiping the handle or the header down, the backdrop and the Android back
 * button close it.
 * Inside a sheet, a block of content is the simple bordered block, never the double-wall card.
 */
const SheetRoot = ({ open, onOpenChange, children }: SheetProps) => (
	// react-doctor-disable-next-line react-doctor/jsx-no-constructed-context-values -- stateless root: it only re-renders with its parent, whose render also rebuilds its children
	<SheetContext value={{ open, setOpen: onOpenChange }}>{children}</SheetContext>
);

export type SheetTriggerNativeProps = Omit<SheetTriggerProps, 'render'> &
	SheetTriggerNativeOnlyProps & {
		/** The element that opens the sheet (`<Button …>`): it gets the press. Without it, `children` in a Pressable. */
		render?: ReactElement<{ onPress?: () => void; children?: ReactNode }>;
	};

/** Opens the sheet. `render={<Button … />}` is the button (the web's `render`); without it a plain Pressable. */
const SheetTrigger = ({ render, accessibilityLabel, className, children }: SheetTriggerNativeProps) => {
	const { setOpen } = use(SheetContext);
	// The element keeps its own press (run first) and its label: `children`, when given, replace it (the web's `render`).
	if (isValidElement(render)) {
		return cloneElement(render, {
			onPress: () => {
				render.props.onPress?.();
				setOpen(true);
			},
			children: children ?? render.props.children,
		});
	}
	return (
		<Pressable
			accessibilityRole="button"
			accessibilityLabel={accessibilityLabel}
			onPress={() => setOpen(true)}
			className={className}
		>
			{isValidElement(children) ? children : <Text className="text-foreground">{children}</Text>}
		</Pressable>
	);
};

export type SheetContentNativeProps = SheetContentProps & SheetContentNativeOnlyProps;

/**
 * The surface: backdrop, handle, then `children` scrolling inside `maxHeight`. Closing plays the exit to its end before
 * the Modal goes, so the page behind is uncovered only once the sheet is down. The surface and the toast stack over it
 * are modal for VoiceOver (its escape gesture closes); TalkBack reaches the backdrop as a button named `closeLabel`,
 * and Back closes. Inside a `PageStack`, hidden while its screen is not the current one: at once, on the push's first
 * frame, with no exit animation; it comes back still open on the way back, its contents remounted (uncontrolled field
 * text and its inner scroll start fresh).
 */
const SheetContent = ({
	title,
	className,
	maxHeight = '80vh',
	closeLabel = 'Close',
	testID,
	children,
}: SheetContentNativeProps) => {
	const { open, setOpen } = use(SheetContext);
	const still = useReducedMotion();
	// A Modal is a window of its own, over every screen: inside a PageStack it hides while its screen is not the current
	// one (a push covered it, or it is kept behind), and comes back still open once a back returns to it. A hidden Modal
	// renders nothing, so its contents remount then.
	const current = useIsCurrentScreen();
	const close = () => setOpen(false);
	// Mounted from the open until the exit has played out.
	const [shown, setShown] = useState(open);
	// `y`: the surface's drop in points (0 = up); `fade`: the backdrop's opacity, the surface's too under reduced motion.
	// Below the screen until the first layout gives the surface's height (no flash of the surface before the enter).
	const [y] = useState(() => new Animated.Value(OFFSCREEN));
	const [fade] = useState(() => new Animated.Value(0));
	const size = useRef(0);
	// The scroll view's offset: the title and the description (inside it) drag the sheet only while the list is at its top.
	const top = useRef(true);
	// The enter waits for the first layout (it slides the surface's own height).
	const entering = useRef(false);

	useEffect(() => {
		if (!open) {
			return;
		}
		// A reopened sheet's scroll view starts back at its top (its contents remount): so does the swipe zones' guard.
		top.current = true;
		// oxlint-disable-next-line react/set-state-in-effect -- the Modal mounts, then the enter plays on its layout
		setShown(true);
		// The Modal is up and was laid out before (a reopen, even during the exit): the surface goes up from where it is.
		// Else the enter waits for the Modal's first layout.
		if (shown && size.current > 0) {
			entering.current = false;
			rise(y, fade, still);
		} else {
			entering.current = true;
		}
	}, [open, shown, still, y, fade]);
	// The exit plays from where the surface is (a released drag goes on from its point), then the Modal goes. A mount
	// closed plays nothing; a re-run (StrictMode) starts it again from where it stopped.
	useEffect(() => {
		if (open || !shown) {
			return;
		}
		entering.current = false;
		// Closed before its first layout: it never rose (it is still parked off-screen), so it just goes.
		if (size.current === 0) {
			// oxlint-disable-next-line react/set-state-in-effect -- nothing to play: the Modal goes at once
			setShown(false);
			return;
		}
		const animation = still
			? Animated.timing(fade, { toValue: 0, duration: FADE_OUT_MS, useNativeDriver: true })
			: Animated.parallel([
					Animated.timing(y, { toValue: size.current, duration: EXIT_MS, easing: exit, useNativeDriver: true }),
					Animated.timing(fade, { toValue: 0, duration: EXIT_MS, easing: exit, useNativeDriver: true }),
				]);
		animation.start(({ finished }) => {
			if (finished) {
				// Parked below for the next open (a reduced-motion exit only faded it).
				y.setValue(size.current);
				setShown(false);
			}
		});
		return () => animation.stop();
	}, [open, shown, still, fade, y]);

	const gesture = {
		move: ({ dy }: { dy: number }) => {
			const distance = Math.max(0, dy);
			y.setValue(distance);
			fade.setValue(size.current > 0 ? Math.max(0, 1 - distance / size.current) : 1);
		},
		release: ({ dy, vy }: { dy: number; vy: number }) => {
			if (shouldDismiss(Math.max(0, dy), size.current, vy)) {
				setOpen(false);
				return;
			}
			snapBack(y, fade, still);
		},
		cancel: () => snapBack(y, fade, still),
	};
	// The handle holds no control and sits outside the scroll view: it takes the touch at the down. Claimed only on a move,
	// the drag never reached the sheet on an Android phone (device report D6, not yet re-checked on the phone).
	// A control inside the header (the ✕) answers its own touch first; a downward move past the slop from it is the
	// sheet's (the Pressable gives the touch up), a tap stays the control's.
	const handle = useDrag({
		...gesture,
		press: () => true,
		claim: ({ dx, dy }) => dy > TAP_SLOP && dy > Math.abs(dx),
	});
	// The title and the description sit inside the scroll view: they claim only a downward move past the tap slop while
	// the list is at its top, so a swipe up from them still scrolls a long sheet.
	const zones = useDrag({
		...gesture,
		claim: ({ dx, dy }) => top.current && dy > TAP_SLOP && dy > Math.abs(dx),
	});

	// A direct `Sheet.Header` child is drawn in the fixed top, in this same render and in the app's tree (its contexts
	// reach it); the rest scrolls. Only the first direct one: a second or deeper one stays where it is (see `SheetHeader`).
	const items = Children.toArray(children);
	const header = items.find((item) => isValidElement(item) && item.type === SheetHeader);
	const body = items.filter((item) => item !== header);

	return (
		<Modal
			visible={shown && current}
			transparent
			animationType="none"
			statusBarTranslucent
			navigationBarTranslucent
			onRequestClose={close}
		>
			<View className="flex-1 justify-end">
				{/* Animated.View takes no className: the fill and the tint are on the Pressable inside. */}
				<Animated.View style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, opacity: fade }}>
					<Pressable
						accessibilityRole="button"
						accessibilityLabel={closeLabel}
						onPress={close}
						className={sheetNativeBackdrop}
					/>
				</Animated.View>
				{/* Modal for VoiceOver (its escape gesture closes): the surface and the toast stack drawn over it, so a toast's
				    action stays reachable; the backdrop stays outside (TalkBack reaches it, Back closes). */}
				<View
					accessibilityViewIsModal
					onAccessibilityEscape={close}
					pointerEvents="box-none"
					className="absolute inset-0 justify-end"
				>
					<Animated.View
						testID={testID}
						onLayout={(event) => {
							size.current = event.nativeEvent.layout.height;
							if (entering.current) {
								entering.current = false;
								y.setValue(size.current);
								rise(y, fade, still);
							}
						}}
						style={{ maxHeight: toMaxHeight(maxHeight), opacity: still ? fade : 1, transform: [{ translateY: y }] }}
					>
						<View className={cn(sheetNativeSurface, className)}>
							{/* react-doctor-disable-next-line react-doctor/jsx-no-constructed-context-values -- re-renders only on open, close and exit; its readers are the title and the description */}
							<PartsContext value={{ handlers: zones, title, close }}>
								{/* The fixed top: the handle and `Sheet.Header`, one drag zone taken at the touch down; a control
								    inside (the ✕) answers first and keeps its tap. Only the rest scrolls: on an Android phone a
								    title inside the scroll view lost its pull to the native scroll (2 closes in 13). */}
								<View {...handle} className="shrink-0">
									<View className={sheetNativeGrab}>
										<View
											accessibilityElementsHidden
											importantForAccessibility="no-hide-descendants"
											className={sheetHandle}
										/>
									</View>
									<PlacedHeader value>{header}</PlacedHeader>
								</View>
								<ScrollView
									scrollEventThrottle={16}
									onScroll={(event) => {
										top.current = event.nativeEvent.contentOffset.y <= 0;
									}}
									className={sheetNativeScroll}
								>
									{body}
								</ScrollView>
							</PartsContext>
						</View>
					</Animated.View>
					{/* The Modal is a window over the app's: the toast stack is drawn here while this sheet is the topmost. */}
					<TopLayer />
				</View>
			</View>
		</Modal>
	);
};

/** The title, announced as a heading: draws `Content`'s `title` unless given children; a swipe zone. */
const SheetTitle = ({ className, children }: SheetTitleProps) => {
	const { handlers, title } = use(PartsContext);
	const inHeader = use(InHeader);
	return (
		<View {...(inHeader ? {} : handlers)} className={sheetNativeTitleZone}>
			<Text accessibilityRole="header" className={cn(sheetNativeTitle, className)}>
				{children ?? title}
			</Text>
		</View>
	);
};

/** A muted line under the title; a swipe zone. */
const SheetDescription = ({ className, children }: SheetDescriptionProps) => {
	const inHeader = use(InHeader);
	const { handlers } = use(PartsContext);
	return (
		<View {...(inHeader ? {} : handlers)}>
			<Text className={cn(sheetNativeSubtitle, className)}>{children}</Text>
		</View>
	);
};

/**
 * A visible close button for the header: 44 px, the icon 20 px in the foreground colour. Put it beside the title in
 * `Sheet.Header`, as on the web: `<Sheet.Header><View className="flex-row items-center justify-between pr-2"><Sheet.Title />
 * <Sheet.Close label="…" /></View></Sheet.Header>` (the title gives way to it).
 */
const SheetClose = ({ label, className, children }: SheetCloseProps) => (
	<Pressable
		accessibilityRole="button"
		accessibilityLabel={label}
		onPress={use(PartsContext).close}
		className={cn(sheetNativeClose, className)}
	>
		{isValidElement<{ className?: string }>(children) ? (
			cloneElement(children, { className: cn('size-5 text-foreground', children.props.className) })
		) : (
			<View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" className="size-5">
				<View className="flex-1 items-center justify-center">
					<View className={cn(sheetNativeCrossStroke, 'rotate-45')} />
					<View className={cn(sheetNativeCrossStroke, '-rotate-45')} />
				</View>
			</View>
		)}
	</Pressable>
);

/**
 * The sheet's header: the title row (`Title`, a `Close` beside it) and the `Description`. Put it as a DIRECT child of
 * `Sheet.Content`: it is drawn above the scrolling body, with the handle, and one drag zone with it (a pull down
 * anywhere in it closes the sheet; its ✕ keeps its tap). A provider the header's content needs (a form context) wraps
 * the whole `Sheet`. Nested deeper, or a second one, it stays where it is and scrolls (a dev warning, once per mount). `Title` / `Description`
 * outside a `Header` still work: they scroll with the body, each its own swipe zone.
 */
const SheetHeader = ({ className, children }: SheetHeaderProps) => {
	const placed = use(PlacedHeader);
	// Once per mount (an effect, not each render).
	useEffect(() => {
		if (!placed) {
			warn(
				'Sheet.Header is drawn on top only as the first direct child header of Sheet.Content; this one scrolls with the body.',
			);
		}
	}, [placed]);
	if (!placed) {
		return <View className={className}>{children}</View>;
	}
	return (
		<PlacedHeader value={false}>
			<InHeader value>
				<View className={className}>{children}</View>
			</InHeader>
		</PlacedHeader>
	);
};

/** `Sheet` holds the open state; `.Trigger` opens it; `.Content` is the surface holding `.Title`, `.Description` and your content. */
export const Sheet = Object.assign(SheetRoot, {
	Trigger: SheetTrigger,
	Content: SheetContent,
	Title: SheetTitle,
	Description: SheetDescription,
	Close: SheetClose,
	Header: SheetHeader,
});

export type {
	SheetCloseProps,
	SheetContentProps,
	SheetDescriptionProps,
	SheetHeaderProps,
	SheetPartProps,
	SheetProps,
	SheetTitleProps,
	SheetTriggerProps,
} from './sheet.contract';
