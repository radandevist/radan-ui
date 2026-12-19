import { cn } from '../../lib/cn';
import { Bone } from '../bone/bone.native';
import type { InputSkeletonProps } from './input.contract';
import { inputSkeletonBone } from './input.variants';

// Native stays 44 px at every width (the field's own box has no md: height).
export const InputSkeleton = ({ className }: InputSkeletonProps) => (
	<Bone className={cn(inputSkeletonBone, 'md:h-11', className)} />
);
