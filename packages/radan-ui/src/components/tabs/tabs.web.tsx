/* oxlint-disable react-doctor/no-multi-component-file -- compound component: its parts live beside the root (docs/rules/composition.md) */
import { Tabs as TabsPrimitive } from '@base-ui/react/tabs';

import { cn } from '../../lib/cn';
import { TabsVariantContext, useTabsVariant } from './tabs.context';
import type { TabsCountProps, TabsListProps as ContractListProps } from './tabs.contract';
import { useRevealActive } from './tabs.reveal';
import { TabsCountSkeleton, TabsLabelSkeleton, TabsListSkeleton, TabsTabSkeleton } from './tabs.skeleton.web';
import {
	segmentedCount,
	segmentedList,
	segmentedTab,
	tabsPanel,
	tabsRoot,
	underlineCount,
	underlineList,
	underlineTab,
} from './tabs.variants';

// Platform states live here (hover:, focus-visible:), the shared geometry is in tabs.variants.
const underlineTabState = 'hover:text-foreground';
const segmentedTabState =
	'hover:text-foreground focus-visible:border-ring focus-visible:outline-1 focus-visible:outline-ring focus-visible:ring-[3px] focus-visible:ring-ring/50';

// The documented props live in tabs.contract; `value` and `onValueChange` come from Base UI here (`any`, with its event details).
// `className` is a plain string here (Base UI also takes a state function; the look is ours).
export type TabsProps = Omit<TabsPrimitive.Root.Props, 'className'> & { className?: string };

export type TabsListProps = Omit<TabsPrimitive.List.Props, 'className' | 'ref'> & ContractListProps;

/**
 * One tab. A button by default (a state switch, no URL); `render={<a href="…" />}` (or your router's `Link`) makes it a
 * link: same look, same active state, same keyboard. The tab is then `role="tab"` on an anchor, so Ctrl / middle click
 * and "copy link" still work. Keep the active `value` in step with the URL yourself.
 */
export type TabsTabProps = Omit<TabsPrimitive.Tab.Props, 'nativeButton' | 'className'> & { className?: string };

export type TabsPanelProps = Omit<TabsPrimitive.Panel.Props, 'className'> & { className?: string };

const TabsRoot = ({ className, ...props }: TabsProps) => (
	<TabsPrimitive.Root data-slot="tabs" className={cn(tabsRoot, className)} {...props} />
);

/** The bar. Its `variant` reaches every `Tabs.Tab` and `Tabs.Count` inside by context. */
const TabsList = ({ variant = 'underline', className, ...props }: TabsListProps) => {
	const reveal = useRevealActive<HTMLDivElement>();
	return (
		<TabsVariantContext value={variant}>
			<TabsPrimitive.List
				data-slot="tabs-list"
				data-variant={variant}
				ref={reveal}
				className={cn(variant === 'segmented' ? segmentedList : underlineList, className)}
				{...props}
			/>
		</TabsVariantContext>
	);
};

/**
 * A button, or a link with `render={<a href />}` / `render={<Link to />}`. A rendered element is never a `<button>`,
 * so Base UI is told (`nativeButton`) from `render` itself. No `aria-controls` unless a `Tabs.Panel` matches.
 */
const TabsTab = ({ className, render, ...props }: TabsTabProps) => {
	const segmented = useTabsVariant() === 'segmented';
	return (
		<TabsPrimitive.Tab
			data-slot="tabs-tab"
			render={render}
			nativeButton={render === undefined}
			className={cn(
				segmented ? segmentedTab : underlineTab,
				segmented ? segmentedTabState : underlineTabState,
				className,
			)}
			{...props}
		/>
	);
};

/** The count after a label, whatever it is given (0 too): leave the part out to show none. */
const TabsCount = ({ children, className }: TabsCountProps) => (
	<span
		data-slot="tabs-count"
		className={cn(useTabsVariant() === 'segmented' ? segmentedCount : underlineCount, className)}
	>
		{children}
	</span>
);

const TabsPanel = ({ className, ...props }: TabsPanelProps) => (
	<TabsPrimitive.Panel data-slot="tabs-panel" className={cn(tabsPanel, className)} {...props} />
);

/**
 * Tabs, one component and two looks. `Tabs` holds the value; `Tabs.List variant="underline" | "segmented"` is the bar
 * (underline for a page's main content, segmented inside a closed surface); `Tabs.Tab` takes an icon and a label as
 * children, then `Tabs.Count`; `Tabs.Panel` is optional (a bar may switch a view drawn elsewhere, or navigate).
 */
export const Tabs = Object.assign(TabsRoot, {
	List: Object.assign(TabsList, { Skeleton: TabsListSkeleton }),
	Tab: Object.assign(TabsTab, { Skeleton: TabsTabSkeleton, Label: { Skeleton: TabsLabelSkeleton } }),
	Count: Object.assign(TabsCount, { Skeleton: TabsCountSkeleton }),
	Panel: TabsPanel,
});

export type { TabsCountProps, TabsListSkeletonProps, TabsSkeletonPartProps, TabsVariant } from './tabs.contract';
