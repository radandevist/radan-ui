import type { ReactNode } from 'react';

/**
 * A segment's colour: one of the theme's categorical chart tokens (`chart-1` blue, `chart-2` amber, `chart-3` violet,
 * `chart-4` pink). They carry no status meaning. The legend dot takes the same tones.
 */
export type SplitBarTone = 'chart-1' | 'chart-2' | 'chart-3' | 'chart-4';

export type SplitBarProps = {
	/** The accessible name of the bar ("Price per piece, split"): the library has no i18n. */
	label: string;
	/** The locale of the spoken shares (`fr` reads "29 %"). Required: a runtime default could differ between server and client. */
	locale: string;
	className?: string;
	/**
	 * `SplitBar.Segment`s, directly or in arrays / fragments: their values set the total. Limit: a segment wrapped in
	 * another component is not seen (the bar reads its children's props); it is dropped, with a warning in development.
	 */
	children: ReactNode;
};

export type SplitBarSegmentProps = {
	/** Any amount: the segment's width is its share of the bar's total. Zero, negative or not a finite number: not drawn, not counted. */
	value: number;
	tone: SplitBarTone;
	/** What the segment is ("Purchase"): read with its share to a screen reader, not shown. Shares are whole percents adding up to 100; one under 1 % reads "< 1 %". */
	children: ReactNode;
	className?: string;
};

/** The legend dot, next to a row's label; decorative (the row's text names it). */
export type SplitBarLegendProps = { tone: SplitBarTone; className?: string };

export type SplitBarSkeletonProps = { className?: string };
