import type { ReactElement, ReactNode } from 'react';

export type ButtonVariant = 'default' | 'outline' | 'secondary' | 'ghost' | 'destructive' | 'link';
export type ButtonSize = 'default' | 'xs' | 'sm' | 'lg' | 'icon' | 'icon-xs' | 'icon-sm' | 'icon-lg';

/** The public API, identical on web and native (cross-platform spec, decision 2). */
export type ButtonProps = {
	/**
	 * How strong the button looks. Keep one default button per screen: the main action.
	 * @default 'default'
	 */
	variant?: ButtonVariant;
	/**
	 * The height. The icon sizes are square and hold one icon.
	 * @default 'default'
	 */
	size?: ButtonSize;
	/**
	 * Turns it off. It stays visible but cannot be used.
	 * @default false
	 */
	disabled?: boolean;
	/**
	 * Waiting for the server: a spinner shows and the button cannot be pressed. Change the label yourself. Sets `aria-busy` / `busy`.
	 * @default false
	 */
	loading?: boolean;
	/** Called on a press. On the web it is wired to `onClick`. */
	onPress?: () => void;
	/** Extra classes for the button itself: the layout and the width. */
	className?: string;
	/** Extra classes for the label: colour, size, weight. On native, text utilities in `className` do not reach it (`Text` does not inherit). */
	labelClassName?: string;
	/** What a screen reader says. Needed when the button only holds an icon. */
	accessibilityLabel?: string;
	/** The label. For the icon sizes, pass an icon instead. */
	children?: ReactNode;
};

/**
 * What only the web Button takes, on top of every prop of a `<button>`.
 * @platform web
 */
export type ButtonWebOnlyProps = {
	/** Renders the button as another element: a link with `render={<a href="/x" />}` (add `nativeButton={false}` and `role="link"`) or your router's `Link`. */
	render?: ReactElement;
	/**
	 * Tell Base UI the rendered element is not a `<button>` (a link): `false`. Use it with `render`.
	 * @default true
	 */
	nativeButton?: boolean;
};

/** The grey placeholder shown while a button loads. */
export type ButtonSkeletonProps = {
	/**
	 * The size of the button it stands for: its height and its width.
	 * @default 'default'
	 */
	size?: ButtonSize;
	/** The width and the layout. */
	className?: string;
};
