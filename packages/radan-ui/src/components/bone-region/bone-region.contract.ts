import type { ReactNode } from 'react';

/** A loading region (a screen, a card skeleton): `label` is the announced "Loading…" text, translate it in the app. */
export type BoneRegionProps = {
	/**
	 * What a screen reader says while it loads. It is never shown: translate it in your app.
	 * @default 'Loading…'
	 */
	label?: string;
	/** Extra classes for the region: the width and the spacing. The bones sit in a column with a 16 px gap. */
	className?: string;
	/** The skeleton: bones and the skeletons of the components. Put the region around all of it, once. */
	children?: ReactNode;
};
