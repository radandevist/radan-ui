import type { ComponentProps, ReactElement, ReactNode } from 'react';

/**
 * The frame around every page of an app: the icon rail, the side panel, the top bar and the page area. Never give it
 * `transform`, `contain`, `filter` or `will-change`: they would move the fixed elements of your pages.
 */
export type AppShellProps = ComponentProps<'div'> & {
	/**
	 * Whether the side panel is open. Your app owns it and remembers it (a cookie lets the server draw the right state
	 * at once). A page without a panel leaves `AppShell.Panel` out.
	 * @default true
	 */
	panelOpen?: boolean;
	/** `AppShell.Rail`, the optional `AppShell.Panel`, then `AppShell.Body`. */
	children?: ReactNode;
};

/** The column of icons on the left, 56 px wide, from md. It scrolls when the window is too short for its entries. */
export type AppShellRailProps = Omit<ComponentProps<'nav'>, 'aria-label'> & {
	/** The name of this navigation, said by a screen reader. Not the same as the panel's. */
	'aria-label': string;
	/** `AppShell.Rail.Home`, then the `AppShell.Rail.Item`s. */
	children?: ReactNode;
};

/** The app's mark at the top of the rail, a link to the first page. */
export type AppShellRailHomeProps = Omit<ComponentProps<'a'>, 'aria-label'> & {
	/** The name of the link, said by a screen reader. */
	'aria-label': string;
	/** The link of your router: `render={<Link to="/" />}`. A plain `<a>` without it. */
	render?: ReactElement;
	/** A letter or a logo that fits in 32 px. */
	children?: ReactNode;
};

/** One entry of the rail: an icon, with its name in a tooltip on hover and on keyboard focus. */
export type AppShellRailItemProps = Omit<ComponentProps<'a'>, 'aria-label'> & {
	/** The name of the entry, for the tooltip and for a screen reader. Add the count of the badge to it ("Orders, 3 to check"). */
	'aria-label': string;
	/**
	 * Marks the entry of the page on screen (its look, and `aria-current="page"`).
	 * @default false
	 */
	active?: boolean;
	/** The link of your router: `render={<Link to="/orders" />}`, or a `<button type="button" />`. A plain `<a>` without it. */
	render?: ReactElement;
	/** The icon (drawn at 16 px), then the optional `AppShell.Rail.Badge`. */
	children?: ReactNode;
};

/** The small count on a rail icon. Hidden from screen readers: put the count in the name of the entry. Leave it out to show none. */
export type AppShellRailBadgeProps = ComponentProps<'span'> & {
	/** The count, short: "9+", not "1 204". */
	children?: ReactNode;
};

/** The column of links beside the rail, 247 px wide, from md. Closed, it slides under the rail and its links leave the tab order. */
export type AppShellPanelProps = Omit<ComponentProps<'nav'>, 'aria-label' | 'id'> & {
	/** The name of this navigation, said by a screen reader. Not the same as the rail's. */
	'aria-label': string;
	/** The `AppShell.Panel.Group`s. */
	children?: ReactNode;
};

/** A block of the panel, closed by a line. A screen reader names it after its `AppShell.Panel.Title`. */
export type AppShellPanelGroupProps = ComponentProps<'div'> & {
	/** An `AppShell.Panel.Title`, then the `AppShell.Panel.Item`s. */
	children?: ReactNode;
};

/** The title of a group, on one line: cut with an ellipsis when it is too long. */
export type AppShellPanelTitleProps = Omit<ComponentProps<'div'>, 'id'> & {
	/** The text. */
	children?: ReactNode;
};

/** One entry of the panel: 32 px high from md, 44 px below. */
export type AppShellPanelItemProps = ComponentProps<'a'> & {
	/**
	 * Marks the entry of the page on screen (its look, and `aria-current="page"`; pass your own `aria-current` for a filter).
	 * @default false
	 */
	active?: boolean;
	/** The link of your router: `render={<Link to="/orders" />}`, or a `<button type="button" />`. A plain `<a>` without it. */
	render?: ReactElement;
	/** An icon, the label in a `<span>` (it is cut with an ellipsis when it is too long), then `AppShell.Panel.Count`. */
	children?: ReactNode;
};

/** The count at the right of an entry, whatever it is given (0 too). Leave it out to show none. */
export type AppShellPanelCountProps = ComponentProps<'span'> & {
	/** The number. */
	children?: ReactNode;
};

/** The column of the page. Never give it `transform`, `contain`, `filter` or `will-change`, as for `AppShell`. */
export type AppShellBodyProps = ComponentProps<'div'> & {
	/** `AppShell.TopBar`, a banner if you have one, then `AppShell.Main`. */
	children?: ReactNode;
};

/** The bar above the page, 68 px from md. It is `PhoneTopBar`: put its parts inside for the phone (`PhoneTopBar.Menu`, `.Title`…). */
export type AppShellTopBarProps = ComponentProps<'header'> & {
	/** `AppShell.PanelToggle`, the parts of `PhoneTopBar`, your breadcrumb and your controls. */
	children?: ReactNode;
};

/** The button that opens and closes the panel, from md. Leave it out on a page without a panel. */
export type AppShellPanelToggleProps = Omit<ComponentProps<'button'>, 'aria-label' | 'type'> & {
	/** The name of the button. The same in both states ("Side panel"): a screen reader adds expanded or collapsed. */
	'aria-label': string;
	/** Replaces the default icon. */
	children?: ReactNode;
};

/** The page area, a real `<main>`: the only thing that scrolls from md. Below md the window scrolls. The padding is yours. */
export type AppShellMainProps = ComponentProps<'main'> & {
	/** The page, or its skeleton. */
	children?: ReactNode;
};

/** The boxes of a part while it loads, with no name, link or text: it can be served before you know who the user is. */
export type AppShellSkeletonProps = ComponentProps<'div'> & {
	/** The skeletons of the parts inside. */
	children?: ReactNode;
};

/** The real bar while it loads, with the grey placeholder of the phone's menu button. */
export type AppShellTopBarSkeletonProps = ComponentProps<'header'> & {
	/** `AppShell.PanelToggle.Skeleton`, then the bones of your title and controls. */
	children?: ReactNode;
};

/** The grey placeholder of an icon, in the box of the real one. */
export type AppShellSkeletonIconProps = Omit<ComponentProps<'div'>, 'children'>;

/** The grey placeholder of a line of the panel, in the box of the real one. */
export type AppShellSkeletonLineProps = Omit<ComponentProps<'div'>, 'children'> & {
	/** A Tailwind width class for the text: `w-20` for a title, `w-28` for an entry, `w-5` for a count. */
	width?: string;
};

/** The grey placeholder of an entry of the panel: its icon and its text, in the box of the real one. */
export type AppShellPanelItemSkeletonProps = AppShellSkeletonLineProps & {
	/** What follows the text: `AppShell.Panel.Count.Skeleton`. */
	children?: ReactNode;
};

/**
 * The phone navigation: a drawer on the left, below md, with the same `AppShell.Rail` and `AppShell.Panel` as the frame,
 * lines 44 px high. It follows the finger. Tapping outside, Escape, the system Back or a swipe left closes it. Nothing is
 * drawn before it opens. From md it is gone, and closes if the window grows past it.
 */
export type AppShellDrawerProps = {
	/** Whether the drawer is open. Open it from `PhoneTopBar.Menu`. */
	open: boolean;
	/** Called with the next state: the drawer asks to open (an edge swipe) or to close. */
	onOpenChange: (open: boolean) => void;
	/** The name of the drawer, said by a screen reader ("Navigation"). */
	'aria-label': string;
	/**
	 * The name of the close button, shown only to a keyboard user. Translate it in the app.
	 * @default 'Close'
	 */
	closeLabel?: string;
	/**
	 * Whether a swipe from the left edge opens the drawer. Turn it off on a page where the back arrow takes the menu
	 * button's place (a detail page): the left edge is for going back there. The menu button always opens the drawer.
	 * @default true
	 */
	edgeSwipe?: boolean;
	/** The same `AppShell.Rail` and `AppShell.Panel` as in the frame. A link inside closes the drawer. */
	children?: ReactNode;
};
