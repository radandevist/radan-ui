import { Children, cloneElement, createContext, isValidElement, useContext, useState, type ReactNode } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { cn } from '../../lib/cn';
import { TabsVariantContext, useTabsVariant } from './tabs.context';
import type { TabsCountProps, TabsVariant } from './tabs.contract';
import { TabsCountSkeleton, TabsLabelSkeleton, TabsListSkeleton, TabsTabSkeleton } from './tabs.skeleton.native';
import {
	segmentedBox,
	segmentedCount,
	segmentedList,
	segmentedNativeActive,
	segmentedNativeIcon,
	segmentedNativeLabel,
	segmentedNativeLabelActive,
	tabsPanel,
	tabsRoot,
	underlineBox,
	underlineCount,
	underlineList,
	underlineNativeActive,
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

type TabsState = { value: string | undefined; select: (value: string) => void };
const TabsContext = createContext<TabsState | null>(null);
const useTabs = () => {
	const state = useContext(TabsContext);
	if (!state) {
		throw new Error('Tabs parts must be inside <Tabs>');
	}
	return state;
};

const TabsRoot = ({ value, defaultValue, onValueChange, className, children }: TabsNativeProps) => {
	const [inner, setInner] = useState(defaultValue);
	const select = (next: string) => {
		if (value === undefined) {
			setInner(next);
		}
		onValueChange?.(next);
	};
	return (
		<TabsContext value={{ value: value ?? inner, select }}>
			<View className={cn(tabsRoot, className)}>{children}</View>
		</TabsContext>
	);
};

/**
 * The bar, a `tablist`: a horizontal ScrollView (the web's `overflow-x-auto`) whose content carries the list's look and
 * grows to the full width. Its `variant` reaches every `Tabs.Tab` and `Tabs.Count` inside by context.
 */
const TabsList = ({ variant = 'underline', className, children }: TabsListNativeProps) => (
	<TabsVariantContext value={variant}>
		<ScrollView
			horizontal
			accessibilityRole="tablist"
			showsHorizontalScrollIndicator={false}
			contentContainerClassName={cn(
				variant === 'segmented' ? segmentedList : underlineList,
				'min-w-full flex-row',
				className,
			)}
		>
			{children}
		</ScrollView>
	</TabsVariantContext>
);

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
	for (const child of Children.toArray(children)) {
		if (!isValidElement<{ className?: string }>(child)) {
			text.push(child);
			continue;
		}
		flush();
		parts.push(child.type === TabsCount ? child : cloneElement(child, { className: cn(icon, child.props.className) }));
	}
	flush();
	return (
		<Pressable
			accessibilityRole="tab"
			accessibilityLabel={accessibilityLabel}
			accessibilityState={{ selected: active, disabled }}
			disabled={disabled}
			onPress={() => tabs.select(value)}
			className={cn(
				segmented ? segmentedBox : underlineBox,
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
