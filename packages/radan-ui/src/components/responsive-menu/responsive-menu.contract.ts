import type { ReactNode } from 'react';

export type ResponsiveMenuAlign = 'start' | 'center' | 'end';

export type ResponsiveMenuProps = {
	/** The checked option's value (`''` for a menu of actions: nothing is checked). */
	value: string;
	/** Called with the picked value, then the menu closes. */
	onChange: (value: string) => void;
	/** Picking the checked option still calls `onChange` (default: it only closes the menu). */
	allowCurrent?: boolean;
	/** The dropdown's alignment against its trigger (from `md`). */
	align?: ResponsiveMenuAlign;
	children: ReactNode;
};

export type ResponsiveMenuContentProps = {
	/** The accessible name of the sheet and the dropdown (required, so both are always named); a bare `<ResponsiveMenu.Title />` draws it. */
	title: string;
	/**
	 * Classes for the surface: the sheet below `md`, the dropdown from `md` (e.g. `min-w-[max(220px,var(--anchor-width))]`).
	 * Web: to change their layer, set `--sheet-layer` on `:root` (default 50): the dropdown follows it, unless you set
	 * `--menu-layer` too. Never set `--menu-layer` below `--sheet-layer`: a menu in a sheet would open behind it.
	 */
	className?: string;
	/** The sheet's tallest height (a CSS length): its options scroll beyond it. Default `80vh`. */
	maxHeight?: string;
	/** The accessible name of the sheet's close button, shown only to a keyboard user. Translate it in the app. */
	closeLabel?: string;
	children: ReactNode;
};

export type ResponsiveMenuPartProps = { className?: string; children?: ReactNode };

export type ResponsiveMenuOptionProps = ResponsiveMenuPartProps & {
	value: string;
	/** Shown at 40 % opacity and never picked. */
	disabled?: boolean;
};

export type ResponsiveMenuSkeletonPartProps = { width?: string; className?: string };
