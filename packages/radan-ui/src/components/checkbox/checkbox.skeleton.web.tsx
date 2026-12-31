import { cn } from '../../lib/cn';
import { Bone } from '../bone/bone.web';
import type { CheckboxSkeletonProps } from './checkbox.contract';
import { checkboxSkeletonBone } from './checkbox.variants';

/** The box's silhouette: one bone, the same 16 px. */
export const CheckboxSkeleton = ({ className }: CheckboxSkeletonProps) => (
	<Bone className={cn(checkboxSkeletonBone, className)} />
);
