import type { AriaAttributes, ReactElement, ReactNode } from 'react';

export type ResponsiveMenuAlign = 'start' | 'center' | 'end';

/** One choice among options: a bottom sheet below `md`, a dropdown from `md` (a sheet everywhere on native). */
export type ResponsiveMenuProps = {
	/** The checked option's value (`''` checks nothing). For a menu of actions, see `ResponsiveMenuActionsProps`. */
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

/**
 * A menu of actions, made of `Item`s: each has its own `onSelect`, so the menu takes neither `value` nor `onChange`
 * (giving only one of them is a type error).
 */
export type ResponsiveMenuActionsProps = {
	/** A menu of actions checks nothing: leave it out. */
	value?: undefined;
	/** A menu of actions has no choice to report: leave it out, each `Item` has `onSelect`. */
	onChange?: undefined;
	/** A menu of actions has no option to pick again: leave it out. */
	allowCurrent?: undefined;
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
	 * Which side of the trigger the dropdown opens on (from `md`; it flips if there is no room). Use `top` for a trigger at the bottom of the screen, such as a selection bar. Does nothing in the sheet.
	 * @default 'bottom'
	 */
	side?: 'bottom' | 'top';
	/**
	 * The accessible name of the sheet's close button, shown only to a keyboard user. Translate it in the app.
	 * @default 'Close'
	 */
	closeLabel?: string;
	/** `Title`, `Subtitle`, `Heading`, then the `Option`s or `Item`s and `Separator`s. */
	children: ReactNode;
};

/**
 * What only the web `ResponsiveMenu.Content` takes.
 * @platform web
 */
export type ResponsiveMenuContentWebOnlyProps = {
	/** `data-*` attributes (a test id) land on the surface, the sheet or the dropdown, whichever opens. */
	[attribute: `data-${string}`]: string | undefined;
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

/** Items that belong together. In the dropdown, its `Heading` names the group for a screen reader. */
export type ResponsiveMenuGroupProps = ResponsiveMenuPartProps;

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

/** One action. Pressing it closes the menu, then runs `onSelect` once; it takes `Item.Icon`, `Item.Label`, `Item.Description` and `Item.Meta`. */
export type ResponsiveMenuItemProps = ResponsiveMenuPartProps & {
	/** What runs once the menu has closed, with the focus back on the trigger (unless it opens a dialog or a drawer). */
	onSelect?: () => void;
	/**
	 * `danger` paints a destructive action in the destructive colour.
	 * @default 'default'
	 */
	tone?: 'default' | 'danger';
	/**
	 * Dimmed, and it does nothing when pressed. It still takes the keyboard focus, so a screen reader reads it with its `Item.Description` (the reason).
	 * @default false
	 */
	disabled?: boolean;
};

/** The `aria-*` attributes a row takes (the menu sets `aria-checked` and `aria-disabled` itself, from `checked` and `disabled`: do not pass them). */
type ResponsiveMenuRowAria = Omit<AriaAttributes, 'aria-checked' | 'aria-disabled'>;

/**
 * What only the web `ResponsiveMenu.Option` takes.
 * @platform web
 */
export type ResponsiveMenuOptionWebOnlyProps = ResponsiveMenuRowAria & {
	/** An id, for a test or a label. `data-*` attributes pass too. Handlers and `title` are not taken. */
	id?: string;
};

/**
 * What only the native `ResponsiveMenu.Option` takes.
 * @platform native
 */
export type ResponsiveMenuOptionNativeOnlyProps = {
	/** For tests. */
	testID?: string;
	/** The name a screen reader says, when `children` is not text. */
	accessibilityLabel?: string;
};

/**
 * What only the web `ResponsiveMenu.Item` takes.
 * @platform web
 */
export type ResponsiveMenuItemWebOnlyProps = ResponsiveMenuRowAria & {
	/** An id, for a test or a label. `data-*` attributes pass too. Handlers and `title` are not taken: use `onSelect`, and `Item.Description` for a reason. */
	id?: string;
	/** The element to draw instead of the button, for a link: `render={<a href="/users" />}` or your router's `<Link />`. It keeps middle click, ctrl click and the address in the status bar. */
	render?: ReactElement;
};

/** A choice that stays open when pressed: a row with its box, ticked or not. It takes `Item.Icon`, `Item.Label`, `Item.Description` and `Item.Meta` like an `Item`. */
export type ResponsiveMenuCheckboxItemProps = ResponsiveMenuPartProps & {
	/** Whether the box is ticked. The box shows this and nothing else: the menu holds no state of its own, so a parent that refuses a change keeps the old box. */
	checked: boolean;
	/** Called once per press with the opposite of `checked` (the value the row had when it was pressed). The menu stays open. */
	onCheckedChange: (checked: boolean) => void;
	/**
	 * Dimmed, and it does nothing when pressed. It still takes the keyboard focus, so a screen reader reads it with its `Item.Description` (the reason).
	 * @default false
	 */
	disabled?: boolean;
};

/**
 * What only the web `ResponsiveMenu.CheckboxItem` takes.
 * @platform web
 */
export type ResponsiveMenuCheckboxItemWebOnlyProps = ResponsiveMenuRowAria & {
	/** An id, for a test or a label. `data-*` attributes pass too. Handlers and `title` are not taken: use `onCheckedChange`. */
	id?: string;
};

/** Options that make one choice inside a menu of actions: the `Option`s in it are radio rows, checked by `value`. */
export type ResponsiveMenuRadioGroupProps = {
	/** The `value` of the checked `Option`. */
	value: string;
	/** Called with the `value` of the option pressed (not when the checked one is pressed again). The menu closes. */
	onValueChange: (value: string) => void;
	/** Names the group for a screen reader, when no `Group` `Heading` does. */
	'aria-label'?: string;
	/** The `Option`s. */
	children: ReactNode;
};

/** The icon of an item, in its 20 px slot (16 px in the dropdown). It takes the item's colour when the tone is `danger`. */
export type ResponsiveMenuItemIconProps = ResponsiveMenuPartProps;

/** The label of an item: it takes the room the other parts leave, and wraps on a narrow screen. */
export type ResponsiveMenuItemLabelProps = ResponsiveMenuPartProps;

/** A muted line under the label, never coloured: two or three words, such as why the item is disabled ("Owner only"). A screen reader reads it with the item. */
export type ResponsiveMenuItemDescriptionProps = ResponsiveMenuPartProps;

/** A muted note on the right of an item ("Ctrl K"). */
export type ResponsiveMenuItemMetaProps = ResponsiveMenuPartProps;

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

/**
 * What only the native `ResponsiveMenu.Item` takes.
 * @platform native
 */
export type ResponsiveMenuItemNativeOnlyProps = {
	/** An id for tests. */
	testID?: string;
	/** The name a screen reader says, when it should differ from the label. */
	accessibilityLabel?: string;
};
