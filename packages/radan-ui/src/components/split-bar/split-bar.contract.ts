import type { ReactNode } from 'react';

/**
 * A segment's colour: one of the theme's categorical chart tokens (`chart-1` blue, `chart-2` amber, `chart-3` violet,
 * `chart-4` pink). They carry no status meaning. The legend dot takes the same tones.
 */
export type SplitBarTone = 'chart-1' | 'chart-2' | 'chart-3' | 'chart-4';

/** A thin bar split into proportional segments. To a screen reader it is a list: each segment reads its name and share. */
export type SplitBarProps = {
	/** The accessible name of the bar ("Price per piece, split"): the library has no i18n. */
	label: string;
	/** The locale of the spoken shares (`fr` reads "29 %"). Required: a runtime default could differ between server and client. */
	locale: string;
	/** Extra classes, for the layout and the width. */
	className?: string;
	/**
	 * `SplitBar.Segment`s, directly or in arrays / fragments: their values set the total. Limit: a segment wrapped in
	 * another component is not seen (the bar reads its children's props); it is dropped, with a warning in development.
	 */
	children: ReactNode;
};

/** One part of the bar. It draws nothing itself: `SplitBar` reads its props and draws it. */
export type SplitBarSegmentProps = {
	/** Any amount: the segment's width is its share of the bar's total. Zero, negative or not a finite number: not drawn, not counted. */
	value: number;
	/** The colour of the segment: one of the four chart tones. */
	tone: SplitBarTone;
	/** What the segment is ("Purchase"): read with its share to a screen reader, not shown. Shares are whole percents adding up to 100; one under 1 % reads "< 1 %". */
	children: ReactNode;
	/** Extra classes for the segment: a colour override, a rounded end. */
	className?: string;
};

/** The legend dot, next to a row's label. It is decorative: the row's text names it. */
export type SplitBarLegendProps = {
	/** The colour of the dot. Use the same tone as the segment it stands for. */
	tone: SplitBarTone;
	/** Extra classes, for the spacing. */
	className?: string;
};

/** The skeleton of the bar: one bone with the bar's height, width and radius. */
export type SplitBarSkeletonProps = {
	/** Extra classes, for the width. */
	className?: string;
};

/** The skeleton of a legend dot: a bone with the dot's size. */
export type SplitBarLegendSkeletonProps = {
	/** Extra classes, for the spacing. */
	className?: string;
};
