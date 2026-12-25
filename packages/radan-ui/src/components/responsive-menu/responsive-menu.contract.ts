import type { ReactElement, ReactNode } from 'react';

export type ResponsiveMenuAlign = 'start' | 'center' | 'end';

/** One choice among options: a bottom sheet below `md`, a dropdown from `md` (a sheet everywhere on native). */
export type ResponsiveMenuProps = {
	/** The checked option's value (`''` for a menu of actions: nothing is checked). */
	value: string;
	/** Called with the picked value, then the menu closes. */
	onChange: (value: string) => void;
	/**
	 * Picking the checked option still calls `onChange`. By default it only closes the menu.
	 * @default false
	 */
	allowCurrent?: boolean;
	/**
	 * The dropdown's alignment against its trigger (from `md`).
	 * @default 'start'
	 */
	align?: ResponsiveMenuAlign;
	/** `ResponsiveMenu.Trigger`, then `ResponsiveMenu.Content`. */
	children: ReactNode;
};

/** The button that opens the menu. */
export type ResponsiveMenuTriggerSharedProps = {
	/** The element that opens the menu, usually a `<Button />`: it gets the press. Without it the trigger is a plain button. */
	render?: ReactElement;
	/** Extra classes. */
	className?: string;
	/** The label of the button, or the label that replaces the one of `render`. */
	children?: ReactNode;
};

/**
 * What only the native `ResponsiveMenu.Trigger` takes.
 * @platform native
 */
export type ResponsiveMenuTriggerNativeOnlyProps = {
	/** The name a screen reader says, when `children` is not text. */
	accessibilityLabel?: string;
};

/** The surface: the sheet below `md`, the dropdown from `md`. Its children are the same parts in both. */
export type ResponsiveMenuContentProps = {
	/** The accessible name of the sheet and the dropdown (required, so both are always named); a bare `<ResponsiveMenu.Title />` draws it. */
	title: string;
	/**
	 * Classes for the surface: the sheet below `md`, the dropdown from `md` (e.g. `min-w-[max(220px,var(--anchor-width))]`).
	 * Web: to change their layer, set `--sheet-layer` on `:root` (default 50): the dropdown follows it, unless you set
	 * `--menu-layer` too. Never set `--menu-layer` below `--sheet-layer`: a menu in a sheet would open behind it.
	 */
	className?: string;
	/**
	 * The sheet's tallest height (a CSS length): its options scroll beyond it.
	 * @default '80vh'
	 */
	maxHeight?: string;
	/**
	 * The accessible name of the sheet's close button, shown only to a keyboard user. Translate it in the app.
	 * @default 'Close'
	 */
	closeLabel?: string;
	/** `Title`, `Subtitle`, `Heading`, then the `Option`s and `Separator`s. */
	children: ReactNode;
};

export type ResponsiveMenuPartProps = {
	/** Extra classes. */
	className?: string;
	/** What the part shows. */
	children?: ReactNode;
};

/** The title of the sheet. Without children it draws the `title` of `Content`. Not drawn in the dropdown: use `Heading`. */
export type ResponsiveMenuTitleProps = ResponsiveMenuPartProps;

/** A muted line: under the title in the sheet, above the options in the dropdown. */
export type ResponsiveMenuSubtitleProps = ResponsiveMenuPartProps;

/** The muted head line of the dropdown, which also names its group for a screen reader. Not drawn in the sheet, nor on native: use `Title`. */
export type ResponsiveMenuHeadingProps = ResponsiveMenuPartProps;

/** A thin line between two groups of options. */
export type ResponsiveMenuSeparatorProps = {
	/** Extra classes. */
	className?: string;
};

/** One option. Its children are the parts you want: `Option.Icon`, `Option.Label`, `Option.Meta`. The checked one carries a check. */
export type ResponsiveMenuOptionProps = ResponsiveMenuPartProps & {
	/** What `ResponsiveMenu` holds while this option is checked, and what `onChange` receives. */
	value: string;
	/**
	 * Shown at 40 % opacity and never picked.
	 * @default false
	 */
	disabled?: boolean;
};

/** The icon of an option, in its 20 px slot. The svg fills it. */
export type ResponsiveMenuOptionIconProps = ResponsiveMenuPartProps;

/** The label of an option: it takes the room the other parts leave. */
export type ResponsiveMenuOptionLabelProps = ResponsiveMenuPartProps;

/** A muted note on the right of an option ("3 left"). */
export type ResponsiveMenuOptionMetaProps = ResponsiveMenuPartProps;

/** The silhouette of an option row, in the real row's box. Wrap a few in a `BoneRegion`. */
export type ResponsiveMenuOptionSkeletonProps = ResponsiveMenuPartProps;

/** The bone of the icon: the 20 px slot. */
export type ResponsiveMenuIconSkeletonProps = {
	/** Kept for compatibility, has no effect: the icon bone is always 20 px wide. */
	width?: string;
	/** Extra classes. */
	className?: string;
};

/** The bone of the label: a text line that fills the row. */
export type ResponsiveMenuSkeletonPartProps = {
	/**
	 * A Tailwind width class (`w-24`).
	 * @default 'w-1/2'
	 */
	width?: string;
	/** Extra classes. */
	className?: string;
};

/** The bone of the meta: a short text line on the right of the row. */
export type ResponsiveMenuMetaSkeletonProps = {
	/** Extra classes. */
	className?: string;
};

/**
 * What only the web meta bone takes.
 * @platform web
 */
export type ResponsiveMenuMetaSkeletonWebOnlyProps = {
	/**
	 * The width in px.
	 * @default 32
	 */
	width?: number;
};

/**
 * What only the native meta bone takes.
 * @platform native
 */
export type ResponsiveMenuMetaSkeletonNativeOnlyProps = {
	/**
	 * A Tailwind width class (`w-8`): a native bone takes no inline style.
	 * @default 'w-8'
	 */
	width?: string;
};
