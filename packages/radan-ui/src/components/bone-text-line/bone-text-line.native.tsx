import { View } from 'react-native';

import { cn } from '../../lib/cn';
import { Bone } from '../bone/bone.native';
import type { BoneTextLineNativeProps } from './bone-text-line.contract';
import { boneTextLineBar, boneTextLineBox } from './bone-text-line.variants';

// No inline style in this library's native View: `width` is a width class only (`w-24`, `w-[120px]`).
export const BoneTextLine = ({ size, width, className }: BoneTextLineNativeProps) => (
	<View className={cn(boneTextLineBox({ size }), className)}>
		<Bone className={cn(boneTextLineBar({ size }), className, 'w-full', width, 'm-0 p-0')} />
	</View>
);

export type { BoneTextLineNativeProps, BoneTextLineProps, BoneTextLineSize } from './bone-text-line.contract';
