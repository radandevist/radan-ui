import type { ComponentProps, ReactNode } from 'react';

/** The top bar of a phone: the menu button or the back arrow, the title, then the controls on the right. From `md` it is the app's own header. */
export type PhoneTopBarProps = {
	/** The app's own classes, merged after the bar's (the desktop look of the same header). */
	className?: string;
	/** The parts: `PhoneTopBar.Menu`, `.Back`, `.Title`, `.Actions`, and whatever the app keeps in its header from md. */
	children?: ReactNode;
};

/**
 * What only the web `PhoneTopBar` takes.
 * @platform web
 */
export type PhoneTopBarWebOnlyProps = Omit<ComponentProps<'header'>, keyof PhoneTopBarProps>;

/** The navigation toggle, below md only; it hides while a page's back arrow (`data-page-back`) is mounted. */
export type PhoneTopBarMenuProps = {
	/** The accessible name (translated by the app). */
	label: string;
	/** Called on a press: open your navigation. */
	onPress: () => void;
	/** Whether your navigation is open, said to a screen reader. */
	expanded?: boolean;
	/** Replaces the default icon. */
	children?: ReactNode;
};

/** The page's back arrow, fixed over the bar below md (a 44 px target), leading the title from md. */
export type PhoneTopBarBackProps = {
	/** The accessible name (translated by the app). */
	label: string;
	/** Runs on a tap, at most once per guard window. A returned promise that rejects is swallowed (the router reports it). */
	onBack: () => void | Promise<void>;
	/** Replaces the default icon. */
	children?: ReactNode;
};

/** The title of the page on screen: the one the page published, or `fallback` until then. One line, cut with an ellipsis. */
export type PhoneTopBarTitleProps = {
	/** The path of the page on screen (never the navigation's target): the published title only counts for it. */
	path: string;
	/** What the bar shows until the page publishes its own (the server's first paint). */
	fallback: string;
	/** The section's name, shown from md instead of the page's title. Web only: native has no md, so it is not drawn. */
	pageName?: string;
};

/** The slot of the right-hand controls: the pages' own (`PhoneTopBar.Action`) first, then the app's. */
export type PhoneTopBarActionsProps = {
	/** The app's right-hand controls (bell, account…), after the slot. */
	children?: ReactNode;
};

/** A control that one page puts in the bar. It shows while that page is on screen, and draws nothing where it is written. */
export type PhoneTopBarActionProps = {
	/** A page's own control, portalled into the bar's slot just before the app's controls. */
	children: ReactNode;
};

/** The silhouette of the bar: the menu button and the title, as bones. */
export type PhoneTopBarSkeletonProps = {
	/** Extra classes. */
	className?: string;
};

/**
 * What only the native `PhoneTopBar` takes.
 * @platform native
 */
export type PhoneTopBarNativeOnlyProps = {
	/** Draws the hairline under the bar: pass `isScrolledPast(y, HEADER_BORDER_THRESHOLD)` from the screen's `onScroll`. The web bar watches the window by itself. */
	scrolled?: boolean;
};

/** The title a page draws in its h1, with the path it belongs to: a pending navigation must not keep the last page's. */
export type PageTitle = { path: string; title: string };
