import type { BoneLineSize } from '../bone-line/bone-line.contract';

/** A paragraph: `lines` bones, the last one shorter. */
export type BoneTextProps = {
	/**
	 * How many lines. The last one is two thirds wide, unless there is only one.
	 * @default 3
	 */
	lines?: number;
	/**
	 * The height of every line, from 12 px to 28 px.
	 * @default 'sm'
	 */
	size?: BoneLineSize;
	/** Extra classes for the block of lines: the width and the margin. */
	className?: string;
};
