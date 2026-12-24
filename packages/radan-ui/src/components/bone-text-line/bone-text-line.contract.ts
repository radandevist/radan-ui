import type { ComponentProps } from 'react';

export type BoneTextLineSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'title';

/** What both platforms take. */
export type BoneTextLineBaseProps = {
	/**
	 * The text size it stands for: the line is as tall as the real line box (16 px for `xs`, up to 32 px for `title`), and the bar is centred inside it, so two stacked lines keep the space real text has.
	 * @default 'md'
	 */
	size?: BoneTextLineSize;
	/** Extra classes. They go on the box AND on the bar (then `w-full`, the width and `m-0 p-0`): a height, width or radius reaches the bar, margins and padding stay on the box. */
	className?: string;
};

/**
 * What only the web takes, on top of every prop of a `<div>`.
 * @platform web
 */
export type BoneTextLineWebOnlyProps = Omit<ComponentProps<'div'>, 'className'> & {
	/**
	 * A Tailwind width class (`w-2/3`) or a number of px. Without one the bar fills the line.
	 */
	width?: string | number;
};

/**
 * What only native takes.
 * @platform native
 */
export type BoneTextLineNativeOnlyProps = {
	/**
	 * A Tailwind width class (`w-24`, `w-[120px]`): a number is not taken. Without one the bar fills the line.
	 */
	width?: string;
};

/** One text line, as tall as the real line box of its text size, with the bar centred inside. */
export type BoneTextLineProps = BoneTextLineBaseProps & { width?: string | number };

export type BoneTextLineWebProps = BoneTextLineBaseProps & BoneTextLineWebOnlyProps;
export type BoneTextLineNativeProps = BoneTextLineBaseProps & BoneTextLineNativeOnlyProps;
