import type { ReactNode } from 'react';

/** `underline`: the main content of a page. `segmented`: inside a closed surface (drawer, modal, panel, menu). */
export type TabsVariant = 'underline' | 'segmented';

export type TabsCountProps = {
	children?: ReactNode;
	className?: string;
};

export type TabsListSkeletonProps = {
	variant?: TabsVariant;
	/** The announced "Loading…" text, translate it in the app. */
	label?: string;
	className?: string;
	children: ReactNode;
};

export type TabsSkeletonPartProps = { width?: string; className?: string };
