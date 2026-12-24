import type { ReactNode } from 'react';

export type SheetProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	children: ReactNode;
};

export type SheetContentProps = {
	/** The accessible name of the sheet (required, so it is always named); a bare `<Sheet.Title />` draws it. */
	title: string;
	/**
	 * Classes for the sheet's surface. Web: to change the layer of the sheet and its backdrop together, set the
	 * `--sheet-layer` variable on `:root` (default 50; the `ResponsiveMenu` dropdown follows it), not a `z-*` class here, which would leave the backdrop behind.
	 */
	className?: string;
	/** The sheet's tallest height (a CSS length): its content scrolls beyond it. Default `80vh`. */
	maxHeight?: string;
	/** The accessible name of the close button, shown only to a keyboard user. Translate it in the app. */
	closeLabel?: string;
	children: ReactNode;
};

export type SheetPartProps = { className?: string; children?: ReactNode };
