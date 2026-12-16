import { cn } from '../../lib/cn';
import { Bone } from '../bone/bone.native';
import type { SplitBarLegendProps, SplitBarSkeletonProps } from './split-bar.contract';
import { splitBarLegendDot } from './split-bar.variants';

/** The bar's bone: one element, the bar's own height, width and radius (its segments are not known yet). */
export const SplitBarSkeleton = ({ className }: SplitBarSkeletonProps) => (
	<Bone className={cn('h-2 w-full rounded-sm', className)} />
);

/** The legend dot's bone: same size and radius as the dot. */
export const SplitBarLegendSkeleton = ({ className }: Pick<SplitBarLegendProps, 'className'>) => (
	<Bone className={cn(splitBarLegendDot, className)} />
);
