export type BoneLineSize = 'xs' | 'sm' | 'md' | 'lg';

/**
 * One text line: `size` sets the height, `width` is a Tailwind width class (`w-16`, `w-2/3`; default `w-full`).
 * @deprecated It has no line box, so stacked lines touch. Use `BoneTextLine` (`@radandevist/radan-ui/bone-text-line`).
 */
export type BoneLineProps = { size?: BoneLineSize; width?: string; className?: string };
