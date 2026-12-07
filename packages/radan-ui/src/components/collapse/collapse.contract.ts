import type { ReactNode } from 'react';

export type CollapseAxis = 'x' | 'y';
export type CollapseFrom = 'left' | 'right';

export type CollapseProps = {
	/** Whether the content is shown. Closed, it stays mounted but is `inert` and `aria-hidden`. */
	open: boolean;
	/** `x` (default): a button in a toolbar. `y`: a block in a page column. */
	axis?: CollapseAxis;
	/** `x` only: the side the content slides in from (and whose margin it gives back). */
	from?: CollapseFrom;
	/** Layout classes, e.g. `[--collapse-gap:4px]` in a `gap-1` bar (the gap given back is 8 px on `x`, 16 px on `y`). */
	className?: string;
	/** Called when a close ends (not an open, not a cancelled close): the caller can drop the row it kept for the animation. */
	onClosed?: () => void;
	children: ReactNode;
};
