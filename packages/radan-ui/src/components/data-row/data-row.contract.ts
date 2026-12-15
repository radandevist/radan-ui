import type { ReactNode } from 'react';

import type { BoneTextLineSize } from '../bone-text-line/bone-text-line.contract';

export type DataRowPartProps = { className?: string; children?: ReactNode };

/** How the rows of a list are spaced: `divided` (default) puts a hairline between rows, `plain` stacks them tighter. */
export type DataRowListVariant = 'divided' | 'plain';
export type DataRowListProps = DataRowPartProps & { variant?: DataRowListVariant };

/** The label: one line, cut with an ellipsis; `title` (the full text) shows it on hover. */
export type DataRowLabelProps = DataRowPartProps & { title?: string };

export type DataRowListSkeletonProps = DataRowListProps & {
	/** The announced "Loading…" text: translate it in the app. */
	label?: string;
};
/** A text bone: `width` is a Tailwind width class (`w-20`); `size` the text size of the real line (default `sm`, 14 px). */
export type DataRowLineSkeletonProps = {
	width?: string;
	size?: BoneTextLineSize;
	className?: string;
	children?: ReactNode;
};
export type DataRowIconSkeletonProps = { className?: string };
