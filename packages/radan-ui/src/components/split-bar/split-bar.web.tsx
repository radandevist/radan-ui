import { cn } from '../../lib/cn';
import type { SplitBarLegendProps, SplitBarProps } from './split-bar.contract';
import { drawnSegments, SplitBarSegment } from './split-bar.segments';
import { SplitBarLegendSkeleton, SplitBarSkeleton } from './split-bar.skeleton.web';
import { splitBar, splitBarLegend, splitBarSegment, splitBarTone } from './split-bar.variants';

const SplitBarRoot = ({ label, locale, className, children }: SplitBarProps) => {
	const shown = drawnSegments(children, locale);
	// `role="list"`: Safari drops the list role of a `ul` styled `list-style: none`.
	return (
		<ul role="list" aria-label={label} className={cn(splitBar, className)}>
			{shown.map(({ segment, share }) => {
				const { value, tone, className: segmentClass, children: name } = segment.props;
				return (
					<li
						key={segment.key}
						className={cn(splitBarSegment, splitBarTone[tone], segmentClass)}
						style={{ flexGrow: value }}
					>
						<span className="sr-only">
							{name} {share}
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
