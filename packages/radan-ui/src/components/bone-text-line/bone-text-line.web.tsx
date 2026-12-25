import { cn } from '../../lib/cn';
import { Bone } from '../bone/bone.web';
import type { BoneTextLineWebProps } from './bone-text-line.contract';
import { boneTextLineBar, boneTextLineBox } from './bone-text-line.variants';

export const BoneTextLine = ({ size, width, className, style, ...props }: BoneTextLineWebProps) => {
	// ponytail: a number is px, a string a width class.
	const px = Number.isFinite(width);
	const boxStyle = px ? { width, ...style } : style;
	return (
		<div className={cn(boneTextLineBox({ size }), className)} style={boxStyle} {...props}>
			<Bone
				className={cn(boneTextLineBar({ size }), className, 'w-full', px ? undefined : width?.toString(), 'm-0 p-0')}
			/>
		</div>
	);
};

export type { BoneTextLineProps, BoneTextLineSize, BoneTextLineWebProps } from './bone-text-line.contract';
