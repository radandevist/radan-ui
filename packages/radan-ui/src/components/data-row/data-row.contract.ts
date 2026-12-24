import type { ReactNode } from 'react';

import type { BoneTextLineSize } from '../bone-text-line/bone-text-line.contract';

/** The props every part of a row shares. */
export type DataRowPartProps = {
	/** Extra classes, for the layout. */
	className?: string;
	/** The content of the part. */
	children?: ReactNode;
};

/** One row: a label on the left and its values on the right. Put it in a `DataRow.List`. */
export type DataRowProps = DataRowPartProps;

/** How the rows of a list are spaced: `divided` (default) puts a hairline between rows, `plain` stacks them tighter. */
export type DataRowListVariant = 'divided' | 'plain';
/** The list of rows. It is a `dl` on the web. */
export type DataRowListProps = DataRowPartProps & {
	/**
	 * `divided` puts a hairline between the rows, `plain` stacks them tighter.
	 * @default 'divided'
	 */
	variant?: DataRowListVariant;
};

/**
 * The label of a row. Its direct children are sorted by part: `DataRow.Icon` goes first, `DataRow.Mark` (a legend dot)
 * right after the text and never cut, `DataRow.Hint` on a line under the text. Anything else is the text: one line, cut
 * with an ellipsis.
 */
export type DataRowLabelSharedProps = DataRowPartProps;

/**
 * What only the web `DataRow.Label` takes.
 * @platform web
 */
export type DataRowLabelWebOnlyProps = {
	/** The full text, shown on hover when the label is cut. Native has no hover. */
	title?: string;
};

/** The label's props: the shared ones and the web `title`. */
export type DataRowLabelProps = DataRowLabelSharedProps & DataRowLabelWebOnlyProps;

/**
 * The icon of a label: its child is the glyph. It fills the 20 px slot in the muted colour and is hidden from screen
 * readers. Native: the glyph receives that as a `className`; an svg icon needs NativeWind's `styled(Icon, { className:
 * { target: false, nativeStyleMapping: { color: 'color', width: 'width', height: 'height' } } })` (or explicit `color`
 * and `size`): docs/rules/mobile-native.md.
 */
export type DataRowIconProps = DataRowPartProps;
/** A legend dot (a `SplitBar.Legend`) right after the label's text. It is never cut. */
export type DataRowMarkProps = DataRowPartProps;
/** A small line under the label's text ("paid on 12/03"). */
export type DataRowHintProps = DataRowPartProps;
/** A smaller value before the main one, such as the amount in another currency. Optional. */
export type DataRowSecondaryProps = DataRowPartProps;
/** The main value, on the right. Figures line up (tabular numbers). */
export type DataRowValueProps = DataRowPartProps;

/** The skeleton of a list is a loading region: it holds the skeletons of the rows. */
export type DataRowListSkeletonProps = DataRowListProps & {
	/** The announced "Loading…" text: translate it in the app. */
	label?: string;
};
/** The skeleton of a row: the real row, with the skeletons of its parts inside. */
export type DataRowSkeletonProps = DataRowPartProps;
/** A text bone: `width` is a Tailwind width class (`w-20`); `size` the text size of the real line (default `md`, the 15 px row text). */
export type DataRowLineSkeletonProps = {
	width?: string;
	size?: BoneTextLineSize;
	className?: string;
	children?: ReactNode;
};
/** The skeleton of a label: the text bone, laid out like the real label. It can hold `DataRow.Icon.Skeleton`, a `DataRow.Mark` and `DataRow.Hint.Skeleton`. */
export type DataRowLabelSkeletonProps = {
	/**
	 * The width of the text bone, a Tailwind width class.
	 * @default 'w-24'
	 */
	width?: string;
	/**
	 * The text size of the real line.
	 * @default 'md'
	 */
	size?: BoneTextLineSize;
	/** Extra classes. */
	className?: string;
	/** The skeletons of the icon, the mark and the hint. */
	children?: ReactNode;
};
/** The skeleton of an icon: a bone the size of the 20 px slot. */
export type DataRowIconSkeletonProps = {
	/** Extra classes. */
	className?: string;
};
/** The skeleton of a hint: a small bone line. */
export type DataRowHintSkeletonProps = {
	/**
	 * The width of the bone, a Tailwind width class.
	 * @default 'w-20'
	 */
	width?: string;
	/** Extra classes. */
	className?: string;
};
/** The skeleton of the secondary value: a bone of its smaller text. */
export type DataRowSecondarySkeletonProps = {
	/**
	 * The width of the bone, a Tailwind width class.
	 * @default 'w-10'
	 */
	width?: string;
	/**
	 * The text size of the real value.
	 * @default 'sm'
	 */
	size?: BoneTextLineSize;
	/** Extra classes. */
	className?: string;
};
/** The skeleton of the main value: a bone of the row's text size. */
export type DataRowValueSkeletonProps = {
	/**
	 * The width of the bone, a Tailwind width class.
	 * @default 'w-14'
	 */
	width?: string;
	/**
	 * The text size of the real value.
	 * @default 'md'
	 */
	size?: BoneTextLineSize;
	/** Extra classes. */
	className?: string;
};
