import { Children, isValidElement, type ReactNode } from 'react';
import { View } from 'react-native';

import { cn } from '../../lib/cn';
import type { SplitBarLegendProps, SplitBarProps } from './split-bar.contract';
import { drawnSegments, SplitBarSegment } from './split-bar.segments';
import { SplitBarLegendSkeleton, SplitBarSkeleton } from './split-bar.skeleton.native';
import { splitBar, splitBarLegendDot, splitBarSegment, splitBarTone } from './split-bar.variants';

/** The text of a segment's name (strings and numbers, through fragments and elements' children). */
const textOf = (node: ReactNode): string =>
	Children.toArray(node)
		.map((child) => (isValidElement<{ children?: ReactNode }>(child) ? textOf(child.props.children) : String(child)))
		.join('');

/**
 * One accessible node: the bar's `label`, then each segment's name and share as its value ("Purchase 71 %, Shipping
 * 29 %"): the segments are a few pixels wide, too small to reach one by one. The web reads the same words as a list.
 */
const SplitBarRoot = ({ label, locale, className, children }: SplitBarProps) => {
	const shown = drawnSegments(children, locale);
	return (
		<View
			accessible
			accessibilityLabel={label}
			accessibilityValue={{
				text: shown.map(({ segment, share }) => `${textOf(segment.props.children)} ${share}`).join(', '),
			}}
			className={cn(splitBar, 'flex-row', className)}
		>
			{/* No segment: no children, so react-native-css' `empty:` draws the outlined track. Inline flexGrow: a value, not a class. */}
			{shown.length > 0
				? shown.map(({ segment }) => (
						<View
							key={segment.key}
							className={cn(splitBarSegment, splitBarTone[segment.props.tone], segment.props.className)}
							style={{ flexGrow: segment.props.value }}
						/>
					))
				: undefined}
		</View>
	);
};

/** The legend dot, next to a row's label; decorative (the row's text names it). */
const SplitBarLegend = ({ tone, className }: SplitBarLegendProps) => (
	<View
		accessibilityElementsHidden
		importantForAccessibility="no-hide-descendants"
		className={cn(splitBarLegendDot, splitBarTone[tone], className)}
	/>
);

/**
 * A thin bar split into proportional segments: `SplitBar.Segment` (value, tone, the spoken name), and `SplitBar.Legend`,
 * the matching dot for a row's label.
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
