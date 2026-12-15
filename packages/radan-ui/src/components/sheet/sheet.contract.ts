import type { ReactNode } from 'react';

export type SheetProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	children: ReactNode;
};

export type SheetContentProps = {
	/** The accessible name of the sheet (required, so it is always named); a bare `<Sheet.Title />` draws it. */
	title: string;
	/** Classes for the sheet's surface. */
	className?: string;
	/** The sheet's tallest height (a CSS length): its content scrolls beyond it. Default `80vh`. */
	maxHeight?: string;
	/** The accessible name of the close button, shown only to a keyboard user. Translate it in the app. */
	closeLabel?: string;
	children: ReactNode;
};

export type SheetPartProps = { className?: string; children?: ReactNode };
