export type BoneTextLineSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'title';

/**
 * One text line, as tall as the real line box of its text size, with the bar centred inside, so two stacked lines keep the
 * space real text has between them. `width`: a Tailwind width class (`w-2/3`) or a number of px; without one the bar fills the line.
 * `className` lands on the line box only (layout, or `h-lh` plus the real typography when the box must follow the text).
 */
export type BoneTextLineProps = { size?: BoneTextLineSize; width?: string | number; className?: string };
