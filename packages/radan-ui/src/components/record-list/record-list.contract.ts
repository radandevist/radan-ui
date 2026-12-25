import type { ReactNode } from 'react';

/** The props every part of a record list shares. */
export type RecordListPartProps = {
	/** Extra classes, for the layout. */
	className?: string;
	/** The content of the part. */
	children?: ReactNode;
};

/** The list: a `ul` on the web. It holds `RecordList.Item`s. Inside `DataTable.Cards` it is the phone view of a table. */
export type RecordListProps = RecordListPartProps;

/**
 * One row: a title, a status and details. It is static text, or one button when it has `onPress`. A `RecordList.Lead` and a
 * `RecordList.Action` stand beside that button: write them as direct children of the row (a fragment is fine).
 * `className` covers the whole row, its lead and its action included.
 */
export type RecordListItemProps = RecordListPartProps & {
	/**
	 * Makes the whole row one button, except its `RecordList.Lead` and `RecordList.Action` (the same cross-platform press prop as `Button`). Without it the row is static text.
	 * Web: a `<button type="button">` inside the `li`, so only phrasing content (text, `span`s) goes in the row.
	 */
	onPress?: () => void;
	/** The accessible name of a pressable row. By default it is the row's own text (title, status, details). */
	accessibilityLabel?: string;
};

/** The first line of a row: what it is ("V-118 · Cactus dansant"). One line, cut with an ellipsis. */
export type RecordListTitleProps = RecordListPartProps;
/** The pill at the end of the title line. It is never cut. Pass the pill you draw (a string is shown as plain text). */
export type RecordListStatusProps = RecordListPartProps;
/** The muted line under the title: a few facts joined with dots. Two lines at most, then cut. */
export type RecordListDetailsProps = RecordListPartProps;

/**
 * What stands before a row, outside its button: a checkbox. Give the control its own accessible name.
 * Write it as a direct child of `RecordList.Item` (a fragment is fine): wrapped in a component of yours, it would land
 * inside the button.
 */
export type RecordListLeadProps = RecordListPartProps;
/**
 * What stands after a row, outside its button: the button of a menu, a switch. Give the control its own accessible name.
 * Write it as a direct child of `RecordList.Item` (a fragment is fine): wrapped in a component of yours, it would land
 * inside the button.
 */
export type RecordListActionProps = RecordListPartProps;

/** The skeleton of a list is a loading region: it holds the skeletons of the rows. */
export type RecordListSkeletonProps = RecordListPartProps & {
	/** The announced "Loading…" text: translate it in the app. */
	label?: string;
};
/** The skeleton of a row: the real row, with the skeletons of its parts inside. */
export type RecordListItemSkeletonProps = RecordListPartProps;
/** A text bone: `width` is a Tailwind width class (`w-2/3`). */
export type RecordListLineSkeletonProps = { width?: string; className?: string };
/** The skeleton of a title: a text bone. */
export type RecordListTitleSkeletonProps = {
	/**
	 * The width of the bone, a Tailwind width class.
	 * @default 'w-2/3'
	 */
	width?: string;
	/** Extra classes. */
	className?: string;
};
/** The skeleton of a status: a pill bone. */
export type RecordListStatusSkeletonProps = {
	/**
	 * The width of the bone, a Tailwind width class.
	 * @default 'w-16'
	 */
	width?: string;
	/** Extra classes. */
	className?: string;
};
/** The skeleton of the details: a muted text bone on its own line. */
export type RecordListDetailsSkeletonProps = {
	/**
	 * The width of the bone, a Tailwind width class.
	 * @default 'w-1/2'
	 */
	width?: string;
	/** Extra classes. */
	className?: string;
};
/** The skeleton of a lead: a bone of the size of a checkbox. */
export type RecordListLeadSkeletonProps = {
	/** Extra classes. */
	className?: string;
	/** Your own bone, when the control is not a 16 px checkbox. */
	children?: ReactNode;
};
/** The skeleton of an action: a bone of the size of an icon button. */
export type RecordListActionSkeletonProps = {
	/** Extra classes. */
	className?: string;
	/** Your own bone, when the control is not a 32 px button. */
	children?: ReactNode;
};
