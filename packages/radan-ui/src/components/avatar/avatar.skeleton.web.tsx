import { cn } from '../../lib/cn';
import { Bone } from '../bone/bone.web';
import type { AvatarSkeletonProps } from './avatar.contract';
import { avatarKind, avatarSize, avatarSkeletonBone } from './avatar.variants';

/** The avatar's silhouette: one bone, the box of the real one. */
export const AvatarSkeleton = ({ size = 'md', kind = 'person', className }: AvatarSkeletonProps) => (
	<Bone className={cn(avatarSkeletonBone, avatarSize[size].split(' ')[0], avatarKind[kind], className)} />
);
