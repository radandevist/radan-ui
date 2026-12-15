import { Children, Fragment, isValidElement, type ReactElement, type ReactNode } from 'react';

import { cn } from '../../lib/cn';
import type { SplitBarLegendProps, SplitBarProps, SplitBarSegmentProps } from './split-bar.contract';
import { spokenShares } from './split-bar.shares';
import { SplitBarLegendSkeleton, SplitBarSkeleton } from './split-bar.skeleton.web';
import { splitBar, splitBarLegend, splitBarSegment, splitBarTone } from './split-bar.variants';

/** A value that takes a share: finite and above zero. */
const drawn = (value: number) => Number.isFinite(value) && value > 0;

// `SplitBar.Segment` draws nothing itself: `SplitBar` reads its props and draws the `li`, so every share is known (and
// the spoken shares add up to 100 %) on the first render.
const SplitBarSegment = (_props: SplitBarSegmentProps): ReactNode => null;

const warn = (message: string) => {
	if (process.env.NODE_ENV !== 'production') {
		// oxlint-disable-next-line house/no-console-in-source -- a dev-only diagnostic: the library has no logger
		console.warn(`[radan-ui] SplitBar: ${message}`);
	}
};

/** The `SplitBar.Segment` children, through arrays and fragments; anything else is reported (dev) and dropped. */
const segments = (children: ReactNode): ReactElement<SplitBarSegmentProps>[] =>
	Children.toArray(children).flatMap((child) => {
		if (isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment) {
			return segments(child.props.children);
		}
		if (isValidElement<SplitBarSegmentProps>(child) && child.type === SplitBarSegment) {
			return [child];
		}
		warn(
			'only SplitBar.Segment children are drawn (directly, in arrays or fragments); a segment wrapped in another component is ignored.',
		);
		return [];
	});

const SplitBarRoot = ({ label, locale, className, children }: SplitBarProps) => {
	const shown = segments(children).filter((segment) => drawn(segment.props.value));
	const spoken = spokenShares(
		shown.map((segment) => segment.props.value),
		locale,
	);
	// `role="list"`: Safari drops the list role of a `ul` styled `list-style: none`.
	return (
		<ul role="list" aria-label={label} className={cn(splitBar, className)}>
			{shown.map((segment, i) => {
				const { value, tone, className: segmentClass, children: name } = segment.props;
				return (
					<li
						key={segment.key}
						className={cn(splitBarSegment, splitBarTone[tone], segmentClass)}
						style={{ flexGrow: value }}
					>
						<span className="sr-only">
							{name} {spoken[i]}
						</span>
					</li>
				);
			})}
		</ul>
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
