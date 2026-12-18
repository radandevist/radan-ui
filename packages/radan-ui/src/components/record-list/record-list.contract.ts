import type { ReactNode } from 'react';

/** A part's props: its content comes through `children`. */
export type RecordListPartProps = { className?: string; children?: ReactNode };

export type RecordListItemProps = RecordListPartProps & {
	/**
	 * Makes the whole row one button (the same cross-platform press prop as `Button`). Without it the row is static text.
	 * Web: a `<button type="button">` inside the `li`, so only phrasing content (text, `span`s) goes in the row.
	 */
	onPress?: () => void;
	/** The accessible name of a pressable row; by default the row's own text (title, status, details). */
	accessibilityLabel?: string;
};

export type RecordListSkeletonProps = RecordListPartProps & {
	/** The announced "Loading…" text: translate it in the app. */
	label?: string;
};
/** A text bone: `width` is a Tailwind width class (`w-2/3`). */
export type RecordListLineSkeletonProps = { width?: string; className?: string };
