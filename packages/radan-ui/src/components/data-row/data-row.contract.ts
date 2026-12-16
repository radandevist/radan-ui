import type { ReactNode } from 'react';

import type { BoneTextLineSize } from '../bone-text-line/bone-text-line.contract';

/**
 * A part's props. `DataRow.Icon`'s child is the glyph: it fills the 20 px slot in the muted colour. Native: the glyph
 * receives that as a `className`; an svg icon needs NativeWind's `styled(Icon, { className: { target: false,
 * nativeStyleMapping: { color: 'color', width: 'width', height: 'height' } } })` (or explicit `color` / `size`):
 * docs/rules/mobile-native.md.
 */
export type DataRowPartProps = { className?: string; children?: ReactNode };

/** How the rows of a list are spaced: `divided` (default) puts a hairline between rows, `plain` stacks them tighter. */
export type DataRowListVariant = 'divided' | 'plain';
export type DataRowListProps = DataRowPartProps & { variant?: DataRowListVariant };

/**
 * The label (`dt`). Its direct children are sorted by part: `DataRow.Icon` goes first, `DataRow.Mark` (a legend dot)
 * right after the text and never cut, `DataRow.Hint` on a line under the text; anything else is the text, one line cut
 * with an ellipsis (`title`, the full text, shows it on hover).
 */
export type DataRowLabelProps = DataRowPartProps & { title?: string };

export type DataRowListSkeletonProps = DataRowListProps & {
	/** The announced "Loading…" text: translate it in the app. */
	label?: string;
};
/** A text bone: `width` is a Tailwind width class (`w-20`); `size` the text size of the real line (default `md`, the 15 px row text). */
export type DataRowLineSkeletonProps = {
	width?: string;
	size?: BoneTextLineSize;
	className?: string;
	children?: ReactNode;
};
export type DataRowIconSkeletonProps = { className?: string };
