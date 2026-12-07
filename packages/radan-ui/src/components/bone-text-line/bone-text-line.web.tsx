import { cn } from '../../lib/cn';
import { Bone } from '../bone/bone.web';
import type { BoneTextLineProps } from './bone-text-line.contract';
import { boneTextLineBar, boneTextLineBox } from './bone-text-line.variants';

export const BoneTextLine = ({ size, width, className }: BoneTextLineProps) => {
	// ponytail: a number is px, a string a width class.
	const px = Number.isFinite(width);
	return (
		<div className={cn(boneTextLineBox({ size }), className)} style={px ? { width } : undefined}>
			<Bone className={cn(boneTextLineBar({ size }), px ? undefined : width?.toString())} />
		</div>
	);
};

export type { BoneTextLineProps, BoneTextLineSize } from './bone-text-line.contract';
