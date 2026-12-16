import { cn } from '../../lib/cn';
import { Bone } from '../bone/bone.native';
import type { PageBackSkeletonProps } from './page-transition.contract';
import { pageBackSkeletonVariants } from './page-transition.variants';

/** The arrow's silhouette: one hidden 44 px bone (the fill and the pulse are the bone's). */
export const PageBackSkeleton = ({ className }: PageBackSkeletonProps) => (
	<Bone className={cn(pageBackSkeletonVariants(), className)} />
);
