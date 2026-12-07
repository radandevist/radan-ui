import type { ComponentProps } from 'react';

export type BoneTextLineSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'title';

/**
 * One text line, as tall as the real line box of its text size, with the bar centred inside, so two stacked lines keep the
 * space real text has between them. `width`: a Tailwind width class (`w-2/3`) or a number of px; without one the bar fills the line.
 * `className` goes on the box AND on the bar (then `w-full`, the width class, `m-0 p-0`): height, width and radius overrides
 * reach the bar, margins and padding stay on the box. Web takes the rest of the div props; native takes `className` only.
 */
export type BoneTextLineProps = { size?: BoneTextLineSize; width?: string | number; className?: string };

export type BoneTextLineWebProps = Omit<ComponentProps<'div'>, 'className'> & BoneTextLineProps;
