import { Children, Fragment, isValidElement, type ReactElement, type ReactNode } from 'react';

import type { SplitBarSegmentProps } from './split-bar.contract';
import { spokenShares } from './split-bar.shares';

// Shared by both platforms: which segments are drawn, and what each one reads.

/** A value that takes a share: finite and above zero. */
const drawn = (value: number) => Number.isFinite(value) && value > 0;

// `SplitBar.Segment` draws nothing itself: `SplitBar` reads its props and draws it, so every share is known (and the
// spoken shares add up to 100 %) on the first render.
export const SplitBarSegment = (_props: SplitBarSegmentProps): ReactNode => null;

// Shared with the native build, whose React Native types have no Node `process`; Metro and Vite both inline NODE_ENV.
declare const process: { env: { NODE_ENV?: string } };

const warn = (message: string) => {
	if (process.env.NODE_ENV !== 'production') {
		// oxlint-disable-next-line house/no-console-in-source -- a dev-only diagnostic: the library has no logger
		console.warn(`[radan-ui] SplitBar: ${message}`);
	}
};

/** The `SplitBar.Segment` children, through arrays and fragments; anything else is reported (dev) and dropped. */
const segments = (children: ReactNode): ReactElement<SplitBarSegmentProps>[] =>
	Children.toArray(children).flatMap((child) => {
		if (isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment) {
			return segments(child.props.children);
		}
		if (isValidElement<SplitBarSegmentProps>(child) && child.type === SplitBarSegment) {
			return [child];
		}
		warn(
			'only SplitBar.Segment children are drawn (directly, in arrays or fragments); a segment wrapped in another component is ignored.',
		);
		return [];
	});

/** The drawn segments (zero, negative and non-finite values dropped), each with its spoken share. */
export const drawnSegments = (children: ReactNode, locale: string) => {
	const shown = segments(children).filter((segment) => drawn(segment.props.value));
	const spoken = spokenShares(
		shown.map((segment) => segment.props.value),
		locale,
	);
	return shown.map((segment, i) => ({ segment, share: spoken[i] ?? '' }));
};
