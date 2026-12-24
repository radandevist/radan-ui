import type { ReactNode } from 'react';

export type CollapseAxis = 'x' | 'y';
export type CollapseFrom = 'left' | 'right';

/** Animates what appears or disappears in a bar or a page: the room opens, then the content fades in. */
export type CollapseProps = {
	/** Whether the content is shown. Closed, it stays mounted but is `inert` and `aria-hidden`. */
	open: boolean;
	/**
	 * `x`: a button in a toolbar. `y`: a block in a page column.
	 * @default 'x'
	 */
	axis?: CollapseAxis;
	/**
	 * `x` only: the side the content slides in from (and whose margin it gives back).
	 * @default 'left'
	 */
	from?: CollapseFrom;
	/** Layout classes, e.g. `[--collapse-gap:4px]` in a `gap-1` bar (the gap given back is 8 px on `x`, 16 px on `y`). */
	className?: string;
	/** Called when a close ends (not an open, not a cancelled close): the caller can drop the row it kept for the animation. */
	onClosed?: () => void;
	/** What appears and disappears. */
	children: ReactNode;
};
