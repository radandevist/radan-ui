import type { ReactElement, ReactNode } from 'react';

export type DisclosurePartProps = {
	/** Extra classes. */
	className?: string;
	/** What the part holds. */
	children?: ReactNode;
};

/**
 * One fold: `Disclosure.Trigger` (or `Disclosure.Heading` for a section that does not fold), then `Disclosure.Content`.
 * Controlled with `open` + `onOpenChange`, uncontrolled with `defaultOpen` (closed by default).
 */
export type DisclosureProps = DisclosurePartProps & {
	/** Whether the content is shown, when you keep it in your own state. */
	open?: boolean;
	/**
	 * Whether the content is shown first, when the fold keeps its own state.
	 * @default false
	 */
	defaultOpen?: boolean;
	/** Called with the next state on every Trigger press, controlled or not. */
	onOpenChange?: (open: boolean) => void;
};

/**
 * What only the web `Disclosure` takes.
 * @platform web
 */
export type DisclosureWebOnlyProps = {
	/** Renders the fold as another element: `render={<section />}`. A `div` by default. */
	render?: ReactElement;
};

/** Stacks the folds of a list, with the real group's spacing. */
export type DisclosureGroupProps = DisclosurePartProps;

/** The pressable row that opens and closes the content: an icon, a label, a meta, and the chevron. */
export type DisclosureTriggerProps = DisclosurePartProps;

/** A section that does not fold: the row's look as a heading, with no chevron. Its content stays open whatever `open` says. */
export type DisclosureHeadingSharedProps = DisclosurePartProps;

/**
 * What only the web `Disclosure.Heading` takes.
 * @platform web
 */
export type DisclosureHeadingWebOnlyProps = {
	/** Renders the heading as another element: `render={<h2 />}` sets the level. An `h3` by default. */
	render?: ReactElement;
};

/** The icon of the row, in its 20 px slot. The svg fills it. */
export type DisclosureIconProps = DisclosurePartProps;

/** The label of the row: one line, cut with an ellipsis. It names the content for a screen reader. */
export type DisclosureLabelProps = DisclosurePartProps;

/** What shows when the fold is open. It is mounted while closed too, but hidden from the screen and the keyboard. */
export type DisclosureContentProps = DisclosurePartProps;

/** `muted` (default) for a count or a summary; `warning` (`status-warning`) for points to check: say it in words too. */
export type DisclosureMetaTone = 'muted' | 'warning';

/**
 * The muted note on the right of the row ("3 / 20"); cut with an ellipsis when the row is short. Its `Disclosure.Meta.Icon`s
 * go first, the rest is the text.
 */
export type DisclosureMetaProps = DisclosurePartProps & {
	/**
	 * The colour of the note.
	 * @default 'muted'
	 */
	tone?: DisclosureMetaTone;
};

/** A small icon in front of the text of the meta, in its tone's colour: a warning sign next to « 2 to check ». */
export type DisclosureMetaIconProps = {
	/** The tone in words ("Warning:"), read before the text: the colour is never the only signal. Translate it in the app. */
	label: string;
	/** Extra classes. */
	className?: string;
	/** The glyph (an svg): it fills the 16 px slot, in the tone's colour. */
	children: ReactNode;
};

/** A text bone: `width` is a Tailwind width class (`w-24`). */
export type DisclosureLineSkeletonProps = {
	/** A Tailwind width class (`w-24`). */
	width?: string;
	/** Extra classes. */
	className?: string;
};

/** The bone of the label: a 15 px text line. */
export type DisclosureLabelSkeletonProps = {
	/**
	 * A Tailwind width class (`w-32`).
	 * @default 'w-24'
	 */
	width?: string;
	/** Extra classes. */
	className?: string;
};

/** The bone of the meta: a short 13 px text line, on the right of the row. */
export type DisclosureMetaSkeletonProps = {
	/**
	 * A Tailwind width class (`w-16`).
	 * @default 'w-12'
	 */
	width?: string;
	/** Extra classes. */
	className?: string;
};

/** The bone of the icon: the 20 px slot. */
export type DisclosureIconSkeletonProps = {
	/** Extra classes. */
	className?: string;
};

/** A loading group: a region announced as « Loading… » that holds the row skeletons. */
export type DisclosureGroupSkeletonProps = DisclosurePartProps & {
	/** The announced "Loading…" text: translate it in the app. */
	label?: string;
};

/** The silhouette of one row, in the real row's frame: compose the icon, label and meta bones inside. The chevron's bone comes with it. */
export type DisclosureSkeletonProps = DisclosurePartProps;
