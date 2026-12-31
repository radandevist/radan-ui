import { cn } from '../../lib/cn';
import { Bone } from '../bone/bone.web';
import type { BadgeSkeletonProps } from './badge.contract';
import { badgeSkeletonBone } from './badge.variants';

/** The pill's silhouette: one bone, 20 px high. */
export const BadgeSkeleton = ({ width = 'w-16', className }: BadgeSkeletonProps) => (
	<Bone className={cn(badgeSkeletonBone, width, className)} />
);
