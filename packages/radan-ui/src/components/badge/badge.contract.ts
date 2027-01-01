import type { ComponentPropsWithoutRef, ReactNode } from 'react';

/** What a badge says about its subject: a plain note (`neutral`), a good state, a point to check, a problem, an information, or the brand's own emphasis (`primary`, for a special case such as « Full access »). */
export type BadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info';

/**
 * A small pill of text that states a status (« Paid », « Overdue »). It is not a control: to press a pill, use `Chip`.
 * Everything that is not a `Badge.Icon` or a `Badge.Dot` (text, numbers, elements) is joined into one label, cut with an ellipsis when the badge is narrower than it. When it is plain text, the full text is also in the `title`: a mouse is needed to read it, so keep the text short.
 */
export type BadgeProps = {
	/** The colour family. The text always says the same thing as the colour: never rely on the colour alone. */
	tone?: BadgeTone;
	/** Extra classes, for the layout. */
	className?: string;
	/** The text, optionally with a `Badge.Icon` or a `Badge.Dot` before it. */
	children: ReactNode;
};

/** What only the web badge takes, on top of every prop of a `<span>`. @platform web */
export type BadgeWebOnlyProps = Omit<ComponentPropsWithoutRef<'span'>, keyof BadgeProps>;

/** The text of a badge: one line, cut with an ellipsis, the full text in the `title`. Plain text inside `Badge` is wrapped in it for you. */
export type BadgeLabelProps = {
	/** The full text, shown on hover when the label is cut. Given for you when the text is plain. */
	title?: string;
	/** Extra classes. */
	className?: string;
	/** The text. */
	children: ReactNode;
};

/** A 12 px icon before the text, in the badge's colour. Hidden from screen readers: the text says it. */
export type BadgeIconProps = {
	/** Extra classes. */
	className?: string;
	/** The glyph: an `<svg>`. */
	children: ReactNode;
};

/** A small round dot before the text, in the badge's colour. Hidden from screen readers: the text says it. */
export type BadgeDotProps = {
	/** Extra classes. */
	className?: string;
};

/** The grey placeholder of a badge while it loads. */
export type BadgeSkeletonProps = {
	/** A Tailwind width class, as wide as the real badge. @default 'w-16' */
	width?: string;
	/** Extra classes. */
	className?: string;
};
