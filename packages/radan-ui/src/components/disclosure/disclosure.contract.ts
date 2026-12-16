import type { ReactNode } from 'react';

export type DisclosurePartProps = { className?: string; children?: ReactNode };

/**
 * One fold: `Disclosure.Trigger` (or `Disclosure.Heading` for a section that does not fold), then `Disclosure.Content`.
 * Controlled with `open` + `onOpenChange`, uncontrolled with `defaultOpen` (closed by default).
 */
export type DisclosureProps = DisclosurePartProps & {
	open?: boolean;
	defaultOpen?: boolean;
	/** Called with the next state on every Trigger press, controlled or not. */
	onOpenChange?: (open: boolean) => void;
};

/** `muted` (default) for a count or a summary; `warning` (`status-warning`) for points to check: say it in words too. */
export type DisclosureMetaTone = 'muted' | 'warning';

/**
 * The muted note on the right of the row ("3 / 20"); cut with an ellipsis when the row is short. Its `Disclosure.Meta.Icon`s
 * go first, the rest is the text.
 */
export type DisclosureMetaProps = DisclosurePartProps & { tone?: DisclosureMetaTone };

export type DisclosureMetaIconProps = {
	/** The tone in words ("Warning:"), read before the text: the colour is never the only signal. No i18n here. */
	label: string;
	className?: string;
	/** The glyph (an svg): it fills the 16 px slot, in the tone's colour. */
	children: ReactNode;
};

/** A text bone: `width` is a Tailwind width class (`w-24`). */
export type DisclosureLineSkeletonProps = { width?: string; className?: string };
export type DisclosureIconSkeletonProps = { className?: string };
export type DisclosureGroupSkeletonProps = DisclosurePartProps & {
	/** The announced "Loading…" text: translate it in the app. */
	label?: string;
};
