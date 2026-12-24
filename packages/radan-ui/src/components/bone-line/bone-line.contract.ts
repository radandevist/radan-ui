export type BoneLineSize = 'xs' | 'sm' | 'md' | 'lg';

/**
 * One text line: `size` sets the height, `width` is a Tailwind width class (`w-16`, `w-2/3`; default `w-full`).
 * @deprecated It has no line box, so stacked lines touch. Use `BoneTextLine` (`@radandevist/radan-ui/bone-text-line`).
 */
export type BoneLineProps = {
	/**
	 * The height of the line, from 12 px to 28 px.
	 * @default 'sm'
	 */
	size?: BoneLineSize;
	/**
	 * A Tailwind width class, e.g. `w-16` or `w-2/3`.
	 * @default 'w-full'
	 */
	width?: string;
	/** Extra classes for the bar: the margin, or a different radius. */
	className?: string;
};
