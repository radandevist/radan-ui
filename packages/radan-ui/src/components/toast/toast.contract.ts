import type { ComponentPropsWithoutRef, ReactNode } from 'react';

export type ToastType = 'default' | 'success' | 'error' | 'warning' | 'info' | 'loading';

/** The small uppercase word over each toast's title, per type. The library has no i18n: the app translates them. */
export type ToasterLabels = Record<ToastType, string>;

/**
 * The stack that shows the toasts. Render it once, near the root of the app, then fire toasts from anywhere with `toast`.
 * The web passes every other prop of sonner's `Toaster` through (`position`, `hotkey`, `offset`, `expand`…).
 */
export type ToasterBaseProps = {
	/** The label of each type (« DONE » for `success`, …). */
	labels: ToasterLabels;
	/** The accessible name of the notifications region ("Notifications"). The web adds sonner's hotkey (`alt+T`). */
	containerAriaLabel: string;
	/** The time shown at the top right of every card ("now"): translate it in the app. Nothing is shown when omitted. */
	now?: string;
	/**
	 * The theme of the toasts. It is the app's theme, never the OS's.
	 * @default 'light'
	 */
	theme?: 'light' | 'dark';
	/**
	 * How long a toast stays, in ms. A `loading` toast stays until it is replaced or dismissed.
	 * @default 4000
	 */
	duration?: number;
	/**
	 * How many toasts the stack shows at once. The next one comes forward when one goes.
	 * @default 3
	 */
	visibleToasts?: number;
	/** Extra classes for the stack's frame. */
	className?: string;
};

/** What a toast carries besides its title: the options of `toast(title, options)`. */
export type ToastData = {
	/** Reuse an id to replace that toast in place (a `loading` toast that turns into `success`). */
	id?: string | number;
	/** A second line under the title. */
	description?: ReactNode;
	/** This toast's own duration in ms. `Infinity` keeps it until it is dismissed. */
	duration?: number;
	/** The chip at the bottom right. Pressing it runs `onClick`, then the toast goes. */
	action?: { label: ReactNode; onClick: () => void };
	/** Called when it is sent away: a swipe or `toast.dismiss`. */
	onDismiss?: (toast: { id: string | number }) => void;
	/** Called when its time ran out. */
	onAutoClose?: (toast: { id: string | number }) => void;
};

/** The props every part of a toast card shares. */
export type ToastPartProps = {
	/** Extra classes, for the layout. */
	className?: string;
	/** The content of the part. */
	children?: ReactNode;
};

/** The toast card, presentational. The `Toaster` draws every toast it shows with these same parts. */
export type ToastProps = {
	/** The tone. It colours the icon tile alone. */
	type?: ToastType;
	/**
	 * No role by default: inside the live region of the `Toaster` a role would announce it twice, and a toast shown
	 * still on a page is not news. Pass `alert` or `status` when you mount it yourself as a live message.
	 */
	role?: 'alert' | 'status';
	/** Extra classes, for the layout and the width. */
	className?: string;
	/** `Toast.Icon`, `Toast.Content`, `Toast.Time`, `Toast.Action`. */
	children?: ReactNode;
};
/** The 40 px tile at the start of the card. Without children it shows the glyph of the toast's `type`. */
export type ToastIconProps = ToastPartProps;
/** The text column of the card: `Toast.Label`, `Toast.Title`, `Toast.Description`. */
export type ToastContentProps = ToastPartProps;
/** The small uppercase word over the title, such as « DONE ». */
export type ToastLabelProps = ToastPartProps;
/** The title of the toast: what happened. */
export type ToastTitleProps = ToastPartProps;
/** A second line under the title, in muted text. */
export type ToastDescriptionProps = ToastPartProps;
/** The time shown at the top right of the card ("now"). */
export type ToastTimeProps = ToastPartProps;

/** The chip at the bottom right of the card. Its text says what it does ("Undo"). */
export type ToastActionSharedProps = ToastPartProps;
/**
 * What only the web `Toast.Action` takes: every prop of a `button`, except `type` (it is always a button).
 * @platform web
 */
export type ToastActionProps = Omit<ComponentPropsWithoutRef<'button'>, 'type'>;
/**
 * What only the native `Toast.Action` takes.
 * @platform native
 */
export type ToastActionNativeOnlyProps = {
	/** Called on a press. The web takes `onClick`. */
	onPress?: () => void;
	/** The accessible name, when the label alone is not enough. The web takes `aria-label`. */
	accessibilityLabel?: string;
};

/** The skeleton of a toast is a loading region: the real card, with the skeletons of its parts inside. */
export type ToastSkeletonProps = {
	/** The announced "Loading…" text: translate it in the app. */
	label?: string;
	/** Extra classes, for the layout and the width. */
	className?: string;
	/** The skeletons of the parts. Without children the default shape shows: icon, label and title. */
	children?: ReactNode;
};
/** The skeleton of the icon tile: a bone the size of the tile. */
export type ToastIconSkeletonProps = {
	/** Extra classes. */
	className?: string;
};
/** The skeleton of the text column: it holds the skeletons of the label, the title and the description. */
export type ToastContentSkeletonProps = ToastPartProps;
/** The skeleton of the label: a small bone line. */
export type ToastLabelSkeletonProps = {
	/**
	 * The width of the bone, a Tailwind width class.
	 * @default 'w-16'
	 */
	width?: string;
	/** Extra classes. */
	className?: string;
};
/** The skeleton of the title: a bone line. */
export type ToastTitleSkeletonProps = {
	/**
	 * The width of the bone, a Tailwind width class.
	 * @default 'w-40'
	 */
	width?: string;
	/** Extra classes. */
	className?: string;
};
/** The skeleton of the description: a bone line. */
export type ToastDescriptionSkeletonProps = {
	/**
	 * The width of the bone, a Tailwind width class.
	 * @default 'w-56'
	 */
	width?: string;
	/** Extra classes. */
	className?: string;
};
/** The skeleton of the time: a small bone in the corner. */
export type ToastTimeSkeletonProps = {
	/**
	 * The width of the bone, a Tailwind width class.
	 * @default 'w-8'
	 */
	width?: string;
	/** Extra classes. */
	className?: string;
};
/** The skeleton of the action chip: a bone with the chip's size. */
export type ToastActionSkeletonProps = {
	/**
	 * The width of the bone, a Tailwind width class.
	 * @default 'w-16'
	 */
	width?: string;
	/** Extra classes. */
	className?: string;
};
