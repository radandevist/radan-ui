import { cn } from '../../lib/cn';
import { Bone } from '../bone/bone.native';
import type { BoneLineProps } from './bone-line.contract';
import { boneLineVariants } from './bone-line.variants';

/** @deprecated No line box, stacked lines touch: use `BoneTextLine`. */
export const BoneLine = ({ size, width = 'w-full', className }: BoneLineProps) => (
	<Bone className={cn(boneLineVariants({ size }), width, className)} />
);

export type { BoneLineProps, BoneLineSize } from './bone-line.contract';
