import { cn } from '../../lib/cn';
import { Bone } from '../bone/bone.web';
import type { SplitBarLegendProps, SplitBarSkeletonProps } from './split-bar.contract';
import { splitBarLegend } from './split-bar.variants';

/** The bar's bone: one element, the bar's own height, width and radius (its segments are not known yet). */
export const SplitBarSkeleton = ({ className }: SplitBarSkeletonProps) => (
	<Bone className={cn('h-2 w-full rounded-sm', className)} />
);

/** The legend dot's bone: same size, radius and spacing as the dot. */
export const SplitBarLegendSkeleton = ({ className }: Pick<SplitBarLegendProps, 'className'>) => (
	<Bone className={cn(splitBarLegend, className)} />
);
