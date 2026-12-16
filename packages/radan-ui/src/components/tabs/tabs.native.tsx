import {
	Children,
	cloneElement,
	createContext,
	isValidElement,
	useCallback,
	useContext,
	useEffect,
	useRef,
	useState,
	type ComponentRef,
	type ReactNode,
} from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { cn } from '../../lib/cn';
import { useReducedMotion } from '../../lib/reduced-motion.native';
import { TabsVariantContext, useTabsVariant } from './tabs.context';
import type { TabsCountProps, TabsVariant } from './tabs.contract';
import { TabsCountSkeleton, TabsLabelSkeleton, TabsListSkeleton, TabsTabSkeleton } from './tabs.skeleton.native';
import {
	segmentedBox,
	segmentedCount,
	segmentedList,
	segmentedNativeActive,
	segmentedNativeHeight,
	segmentedNativeIcon,
	segmentedNativeLabel,
	segmentedNativeLabelActive,
	tabsPanel,
	tabsRoot,
	underlineBox,
	underlineCount,
	underlineList,
	underlineNativeActive,
	underlineNativeHeight,
	underlineNativeCountText,
	underlineNativeIcon,
	underlineNativeLabel,
	underlineNativeLabelActive,
} from './tabs.variants';

// The web props come from Base UI (`value: any`, `render`, DOM attributes); native has its own, a string value.
/** Controlled (`value` + `onValueChange`) or not (`defaultValue`). */
export type TabsNativeProps = {
	value?: string;
	defaultValue?: string;
	onValueChange?: (value: string) => void;
	className?: string;
	children?: ReactNode;
};
export type TabsListNativeProps = {
	/** The look of the bar and of every `Tabs.Tab` in it, passed down by context (default `underline`). */
	variant?: TabsVariant;
	className?: string;
	children?: ReactNode;
};
/** One tab: an icon and a label as children, then `Tabs.Count`. To navigate, change the screen in `onValueChange`. */
export type TabsTabNativeProps = {
	value: string;
	disabled?: boolean;
	/** The spoken name, when the label alone is not enough (an icon-only tab). */
	accessibilityLabel?: string;
	className?: string;
	children?: ReactNode;
};
export type TabsPanelNativeProps = { value: string; className?: string; children?: ReactNode };

type TabsState = {
	value: string | undefined;
	select: (value: string) => void;
	register: (value: string, disabled: boolean) => void;
	unregister: (value: string) => void;
};
const TabsContext = createContext<TabsState | null>(null);
const useTabs = () => {
	const state = useContext(TabsContext);
	if (!state) {
		throw new Error('Tabs parts must be inside <Tabs>');
	}
	return state;
};

// The bar's tabs report where they sit in its content, so the bar can bring the active one into view.
type Box = { x: number; width: number };
const PlaceContext = createContext<(value: string, box: Box) => void>(() => undefined);

const TabsRoot = ({ value, defaultValue, onValueChange, className, children }: TabsNativeProps) => {
	const [inner, setInner] = useState(defaultValue);
	// value -> disabled, in the order the tabs mounted (the bar's order).
	const [tabs, setTabs] = useState<ReadonlyMap<string, boolean>>(new Map());
	const register = useCallback(
		(tab: string, disabled: boolean) =>
			setTabs((prev) => (prev.get(tab) === disabled ? prev : new Map(prev).set(tab, disabled))),
		[],
	);
	const unregister = useCallback(
		(tab: string) =>
			setTabs((prev) => {
				const next = new Map(prev);
				next.delete(tab);
				return next;
			}),
		[],
	);
	// As the web (Base UI): uncontrolled, a selection that is missing or disabled falls back to the first enabled tab; an
	// explicit `defaultValue` is honoured even on a disabled tab until another is chosen. Controlled, `value` is kept as is.
	const firstEnabled = [...tabs].find(([, disabled]) => !disabled)?.[0];
	const honoured = defaultValue !== undefined && inner === defaultValue;
	const valid = inner !== undefined && tabs.has(inner) && (!tabs.get(inner) || honoured);
	const current = value ?? (valid || tabs.size === 0 ? inner : firstEnabled);
	const select = (next: string) => {
		if (value === undefined) {
			setInner(next);
		}
		onValueChange?.(next);
	};
	return (
		<TabsContext value={{ value: current, select, register, unregister }}>
			<View className={cn(tabsRoot, className)}>{children}</View>
		</TabsContext>
	);
};

/**
 * The bar, a `tablist`: a horizontal ScrollView (the web's `overflow-x-auto`) whose content carries the list's look and
 * grows to the full width. The active tab is scrolled into view on mount and whenever it changes (the web's
 * `useRevealActive`), smoothly unless the OS asks for reduced motion. Its `variant` reaches every `Tabs.Tab` and
 * `Tabs.Count` inside by context.
 */
const TabsList = ({ variant = 'underline', className, children }: TabsListNativeProps) => {
	const active = useTabs().value;
	const still = useReducedMotion();
	const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
	// The bar's width, its scroll offset and each tab's box, in the content's coordinates.
	// `shown`: the tab last brought into view.
	const geometry = useRef<{ width: number; offset: number; boxes: Map<string, Box>; shown?: string }>({
		width: 0,
		offset: 0,
		boxes: new Map(),
	});
	const reveal = (animated: boolean) => {
		const g = geometry.current;
		const box = active === undefined ? undefined : g.boxes.get(active);
		if (!box || g.width === 0 || g.shown === active) {
			return;
		}
		g.shown = active;
		let to: number | undefined;
		if (box.x < g.offset) {
			to = box.x;
		} else if (box.x + box.width > g.offset + g.width) {
			to = box.x + box.width - g.width;
		}
		if (to !== undefined) {
			scroll.current?.scrollTo({ x: to, animated });
		}
	};
	// A change of tab after the first layout slides; the first reveal (on layout) jumps.
	useEffect(() => reveal(!still));
	return (
		<TabsVariantContext value={variant}>
			<PlaceContext
				value={(tab, box) => {
					geometry.current.boxes.set(tab, box);
					if (tab === active) {
						reveal(false);
					}
				}}
			>
				<ScrollView
					ref={scroll}
					horizontal
					accessibilityRole="tablist"
					showsHorizontalScrollIndicator={false}
					scrollEventThrottle={16}
					onScroll={(event) => {
						geometry.current.offset = event.nativeEvent.contentOffset.x;
					}}
					onLayout={(event) => {
						geometry.current.width = event.nativeEvent.layout.width;
						reveal(false);
					}}
					contentContainerClassName={cn(
						variant === 'segmented' ? segmentedList : underlineList,
						'min-w-full flex-row',
						className,
					)}
				>
					{children}
				</ScrollView>
			</PlaceContext>
		</TabsVariantContext>
	);
};

// `tabular-nums` resolves to nothing in react-native-css: the figures' width comes from the style prop.
const tabular = { fontVariant: ['tabular-nums' as const] };

/** The count after a label, whatever it is given (0 too): leave the part out to show none. */
const TabsCount = ({ children, className }: TabsCountProps) =>
	useTabsVariant() === 'segmented' ? (
		<Text style={tabular} className={cn(segmentedCount, className)}>
			{children}
		</Text>
	) : (
		<View className={cn(underlineCount, className)}>
			<Text style={tabular} className={underlineNativeCountText}>
				{children}
			</Text>
		</View>
	);

/** A tab button announced as `tab` with its selected state; text runs get the label Text, glyphs their size and colour. */
const TabsTab = ({ value, disabled = false, accessibilityLabel, className, children }: TabsTabNativeProps) => {
	const tabs = useTabs();
	const place = useContext(PlaceContext);
	const segmented = useTabsVariant() === 'segmented';
	const active = tabs.value === value;
	const label = cn(
		segmented ? segmentedNativeLabel : underlineNativeLabel,
		active && (segmented ? segmentedNativeLabelActive : underlineNativeLabelActive),
	);
	// The glyph takes the label's colour (no `currentColor` on native) and the web's `[&_svg]` size.
	const icon = cn(
		segmented ? segmentedNativeIcon : underlineNativeIcon,
		active ? 'text-foreground' : 'text-muted-foreground',
	);
	// The icon is a leading element with no children (an svg glyph): its size and colour are cloned on, as the web's
	// `[&_svg]`. `Tabs.Count` stays itself. Any other element (a `<Trans>` with its text) is label text, in the label's Text.
	// ponytail: "no children" stands for "a glyph"; a translation element without children (a compiled `<Trans id />`)
	// must come after text. A `Tabs.Tab.Icon` slot is the upgrade if apps need it.
	const parts: ReactNode[] = [];
	let text: ReactNode[] = [];
	const flush = () => {
		if (text.length > 0) {
			parts.push(
				<Text key={`label-${parts.length}`} numberOfLines={1} className={label}>
					{text}
				</Text>,
			);
		}
		text = [];
	};
	for (const [index, child] of Children.toArray(children).entries()) {
		if (isValidElement<{ className?: string }>(child) && child.type === TabsCount) {
			flush();
			parts.push(child);
		} else if (
			index === 0 &&
			isValidElement<{ className?: string; children?: ReactNode }>(child) &&
			child.props.children === undefined
		) {
			parts.push(cloneElement(child, { className: cn(icon, child.props.className) }));
		} else {
			text.push(child);
		}
	}
	flush();
	const { register, unregister } = tabs;
	useEffect(() => register(value, disabled), [register, value, disabled]);
	useEffect(() => () => unregister(value), [unregister, value]);
	return (
		<Pressable
			accessibilityRole="tab"
			accessibilityLabel={accessibilityLabel}
			accessibilityState={{ selected: active, disabled }}
			disabled={disabled}
			onPress={() => tabs.select(value)}
			onLayout={(event) => place(value, event.nativeEvent.layout)}
			className={cn(
				segmented ? cn(segmentedBox, segmentedNativeHeight) : cn(underlineBox, underlineNativeHeight),
				'flex-row',
				segmented && 'border border-transparent',
				active && (segmented ? segmentedNativeActive : underlineNativeActive),
				disabled && 'opacity-50',
				className,
			)}
		>
			{parts}
		</Pressable>
	);
};

/** The view of one value: rendered only while its tab is active (the web's Base UI panel unmounts too). */
const TabsPanel = ({ value, className, children }: TabsPanelNativeProps) =>
	useTabs().value === value ? <View className={cn(tabsPanel, className)}>{children}</View> : null;

/**
 * Tabs, one component and two looks. `Tabs` holds the value; `Tabs.List variant="underline" | "segmented"` is the bar
 * (underline for a page's main content, segmented inside a closed surface: drawer, modal, panel); `Tabs.Tab` takes an
 * icon and a label as children, then `Tabs.Count`; `Tabs.Panel` is optional (a bar may switch a view drawn elsewhere).
 */
export const Tabs = Object.assign(TabsRoot, {
	List: Object.assign(TabsList, { Skeleton: TabsListSkeleton }),
	Tab: Object.assign(TabsTab, { Skeleton: TabsTabSkeleton, Label: { Skeleton: TabsLabelSkeleton } }),
	Count: Object.assign(TabsCount, { Skeleton: TabsCountSkeleton }),
	Panel: TabsPanel,
});

export type { TabsCountProps, TabsListSkeletonProps, TabsSkeletonPartProps, TabsVariant } from './tabs.contract';
