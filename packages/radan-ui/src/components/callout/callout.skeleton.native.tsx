import { View } from 'react-native';

import { cn } from '../../lib/cn';
import { BoneTextLine } from '../bone-text-line/bone-text-line.native';
import { Bone } from '../bone/bone.native';
import type { CalloutIconSkeletonProps, CalloutSkeletonProps, CalloutTextSkeletonProps } from './callout.contract';
import { callout, calloutIcon, calloutText } from './callout.variants';

/** The line's frame, same gap and alignment: compose `Callout.Icon.Skeleton` and `Callout.Text.Skeleton` inside. */
export const CalloutSkeleton = ({ className, children }: CalloutSkeletonProps) => (
	<View className={cn(callout, 'flex-row', className)}>{children}</View>
);

export const CalloutIconSkeleton = ({ className }: CalloutIconSkeletonProps) => (
	<Bone className={cn(calloutIcon, 'rounded', className)} />
);

/** One 15 px text line in its 20 px line box. */
export const CalloutTextSkeleton = ({ width = 'w-2/3', className }: CalloutTextSkeletonProps) => (
	<View className={cn(calloutText, className)}>
		<BoneTextLine size="md" width={width} />
	</View>
);
