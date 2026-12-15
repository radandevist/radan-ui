import { Children, Fragment, createContext, isValidElement, useContext, type ReactNode } from 'react';

import { cn } from '../../lib/cn';
import type { SplitBarLegendProps, SplitBarProps, SplitBarSegmentProps } from './split-bar.contract';
import { SplitBarLegendSkeleton, SplitBarSkeleton } from './split-bar.skeleton.web';
import { splitBar, splitBarLegend, splitBarSegment, splitBarTone } from './split-bar.variants';

const SplitBarContext = createContext<{ total: number; locale?: string }>({ total: 0 });

/** A value that takes a share: finite and above zero. */
const drawn = (value: number) => Number.isFinite(value) && value > 0;

const SplitBarSegment = ({ value, tone, className, children }: SplitBarSegmentProps) => {
	const { total, locale } = useContext(SplitBarContext);
	if (!drawn(value) || total <= 0) {
		return null;
	}
	const share = value / total;
	const percent = new Intl.NumberFormat(locale, {
		style: 'percent',
		// Under 1 %, one decimal ("0.4 %"), so the share does not read as zero.
		maximumFractionDigits: share < 0.01 ? 1 : 0,
	}).format(share);
	return (
		<li className={cn(splitBarSegment, splitBarTone[tone], className)} style={{ flexGrow: value }}>
			<span className="sr-only">
				{children} {percent}
			</span>
		</li>
	);
};

// ponytail: the total is read from the children (arrays and fragments included), so it is known on the first render;
// a segment wrapped in another component is not counted.
const values = (children: ReactNode): number[] =>
	Children.toArray(children).flatMap((child) => {
		if (!isValidElement<{ children?: ReactNode; value?: number }>(child)) {
			return [];
		}
		if (child.type === Fragment) {
			return values(child.props.children);
		}
		const { value } = child.props;
		return child.type === SplitBarSegment && value !== undefined && drawn(value) ? [value] : [];
	});

const SplitBarRoot = ({ label, locale, className, children }: SplitBarProps) => {
	let total = 0;
	for (const value of values(children)) {
		total += value;
	}
	return (
		<SplitBarContext value={{ total, locale }}>
			<ul aria-label={label} className={cn(splitBar, className)}>
				{children}
			</ul>
		</SplitBarContext>
	);
};

const SplitBarLegend = ({ tone, className }: SplitBarLegendProps) => (
	<span aria-hidden className={cn(splitBarLegend, splitBarTone[tone], className)} />
);

/**
 * A thin bar split into proportional segments: `SplitBar.Segment` (value, tone, the spoken name), and `SplitBar.Legend`,
 * the matching dot for a row's label. A list to a screen reader: each segment reads its name and share.
 */
export const SplitBar = Object.assign(SplitBarRoot, {
	Segment: SplitBarSegment,
	Legend: Object.assign(SplitBarLegend, { Skeleton: SplitBarLegendSkeleton }),
	Skeleton: SplitBarSkeleton,
});

export type {
	SplitBarLegendProps,
	SplitBarProps,
	SplitBarSegmentProps,
	SplitBarSkeletonProps,
	SplitBarTone,
} from './split-bar.contract';
