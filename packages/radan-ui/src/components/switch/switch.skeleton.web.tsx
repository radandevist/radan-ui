import { cn } from '../../lib/cn';
import { Bone } from '../bone/bone.web';
import type { SwitchSkeletonProps } from './switch.contract';
import { switchSize, switchSkeletonBone } from './switch.variants';

/** The track's silhouette: one bone, the size of the switch. */
export const SwitchSkeleton = ({ size = 'default', className }: SwitchSkeletonProps) => (
	<Bone className={cn(switchSkeletonBone, switchSize[size].track, className)} />
);
