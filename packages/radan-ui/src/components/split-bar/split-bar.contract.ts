import type { ReactNode } from 'react';

/**
 * A segment's colour: one theme tone (no chart palette in the theme yet). `info` = `status-open-foreground`, `warning` =
 * `status-warning`, `neutral` = `muted-foreground`, `success` = `status-success`. The legend dot takes the same tones.
 */
export type SplitBarTone = 'info' | 'warning' | 'neutral' | 'success';

export type SplitBarProps = {
	/** The accessible name of the bar ("Price per piece, split"): the library has no i18n. */
	label: string;
	/** The locale of the spoken shares (`fr` reads "29 %"). Default: the runtime's. */
	locale?: string;
	className?: string;
	/** `SplitBar.Segment`s, directly or in arrays / fragments: their values set the total. */
	children: ReactNode;
};

export type SplitBarSegmentProps = {
	/** Any amount: the segment's width is its share of the bar's total. Zero, negative or not a finite number: not drawn, not counted. */
	value: number;
	tone: SplitBarTone;
	/** What the segment is ("Purchase"): read with its share to a screen reader, not shown. */
	children: ReactNode;
	className?: string;
};

/** The legend dot, next to a row's label; decorative (the row's text names it). */
export type SplitBarLegendProps = { tone: SplitBarTone; className?: string };

export type SplitBarSkeletonProps = { className?: string };
