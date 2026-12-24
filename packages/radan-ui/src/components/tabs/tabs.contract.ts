import type { ReactElement, ReactNode } from 'react';

/** `underline`: the main content of a page. `segmented`: inside a closed surface (drawer, modal, panel, menu). */
export type TabsVariant = 'underline' | 'segmented';

/** Switches between views of the same page. Controlled (`value` + `onValueChange`) or not (`defaultValue`). */
export type TabsProps = {
	/** The open tab, when you keep it in your own state. */
	value?: string;
	/** The first open tab, when the tabs keep their own state. */
	defaultValue?: string;
	/** Called with the value of the tab that was picked. */
	onValueChange?: (value: string) => void;
	/** Extra classes, for the layout and the width. */
	className?: string;
	/** `Tabs.List`, then the optional `Tabs.Panel`s. */
	children?: ReactNode;
};

/** The bar of tabs. */
export type TabsListProps = {
	/**
	 * The look of the bar and of every `Tabs.Tab` in it, passed down to them. Underline for the content of a page,
	 * segmented inside a panel, a drawer or a menu.
	 * @default 'underline'
	 */
	variant?: TabsVariant;
	/** Extra classes, for the layout and the width. */
	className?: string;
	/** The `Tabs.Tab`s. */
	children?: ReactNode;
};

/** One tab: an icon and a label as children, then `Tabs.Count`. To navigate, change the screen in `onValueChange`. */
export type TabsTabProps = {
	/** What `Tabs` holds while this tab is open. */
	value: string;
	/**
	 * Turns this tab off.
	 * @default false
	 */
	disabled?: boolean;
	/** Extra classes. */
	className?: string;
	/** An icon and a label, then `Tabs.Count`. */
	children?: ReactNode;
};

/**
 * What only the web `Tabs.List` takes.
 * @platform web
 */
export type TabsListWebOnlyProps = {
	/** The name of the bar, said by a screen reader ("Orders"). Native has no name for the bar. */
	'aria-label'?: string;
};

/**
 * What only the web `Tabs.Tab` takes.
 * @platform web
 */
export type TabsTabWebOnlyProps = {
	/** Renders the tab as another element: a link with `render={<a href="…" />}` or your router's `Link`. */
	render?: ReactElement;
	/** The name a screen reader says, when the label alone is not enough (an icon-only tab). On native it is `accessibilityLabel`. */
	'aria-label'?: string;
};

/**
 * What only the native `Tabs.Tab` takes.
 * @platform native
 */
export type TabsTabNativeOnlyProps = {
	/** The name a screen reader says, when the label alone is not enough (an icon-only tab). On the web it is `aria-label`. */
	accessibilityLabel?: string;
};

/** The content of one tab. It shows while the tab with the same `value` is open. Optional: a bar may switch a view drawn elsewhere. */
export type TabsPanelProps = {
	/** The `value` of the tab that opens it. */
	value: string;
	/** Extra classes. */
	className?: string;
	/** What the tab shows. */
	children?: ReactNode;
};

/** A small number after the label, whatever it is given (0 too). Leave the part out to show none. */
export type TabsCountProps = {
	/** The number. */
	children?: ReactNode;
	/** Extra classes. */
	className?: string;
};

/** The grey placeholder of the bar while it loads. Put `Tabs.Tab.Skeleton`s inside. */
export type TabsListSkeletonProps = {
	/**
	 * The look of the bar, the same as the real `Tabs.List`.
	 * @default 'underline'
	 */
	variant?: TabsVariant;
	/** The announced "Loading…" text, translate it in the app. */
	label?: string;
	/** Extra classes, for the layout and the width. */
	className?: string;
	/** The `Tabs.Tab.Skeleton`s. */
	children: ReactNode;
};

/** The grey placeholder of one tab, in the real tab's box. Put `Tabs.Tab.Label.Skeleton` and `Tabs.Count.Skeleton` inside. */
export type TabsTabSkeletonProps = {
	/** Extra classes. */
	className?: string;
	/** The grey label and count. */
	children: ReactNode;
};

/** The grey placeholder of a tab's label while it loads. */
export type TabsLabelSkeletonProps = {
	/**
	 * A Tailwind width class.
	 * @default 'w-16'
	 */
	width?: string;
	/** Extra classes. */
	className?: string;
};

/** The grey placeholder of a count while it loads. */
export type TabsCountSkeletonProps = {
	/** A Tailwind width class: `w-8` in the underline bar, `w-3` in the segmented one. */
	width?: string;
	/** Extra classes. */
	className?: string;
};

/**
 * The grey placeholder of a label or of a count while it loads.
 * @deprecated Use `TabsLabelSkeletonProps` or `TabsCountSkeletonProps`.
 */
export type TabsSkeletonPartProps = {
	/** A Tailwind width class. The label is `w-16` wide by default; the count is `w-8` (underline) or `w-3` (segmented). */
	width?: string;
	/** Extra classes. */
	className?: string;
};
