import type { RefObject, ComponentPropsWithoutRef, ReactElement, ReactNode } from 'react';

/** A confirmation: a short window that asks one question and holds the page until it is answered. */
export type AlertDialogProps = {
	/** Whether it is open. */
	open: boolean;
	/**
	 * Called with the next state when it asks to open or close: Escape, a press on `AlertDialog.Close`. A click outside never closes it.
	 * Ignore the `false` while something is saving: nothing closes then.
	 */
	onOpenChange: (open: boolean) => void;
	/** Called when the window has finished opening (`true`) or leaving (`false`), animation included. */
	onOpenChangeComplete?: (open: boolean) => void;
	/** `AlertDialog.Content`. */
	children: ReactNode;
};

/** The window. It keeps its size: a body taller than the screen scrolls inside, the title and the actions stay in sight. */
export type AlertDialogContentProps = Omit<ComponentPropsWithoutRef<'div'>, 'title'> & {
	/** Extra classes for the window, for its width. */
	className?: string;
	/** The element that gets the focus when the window opens, when it is not the first button (the safe one of two). */
	initialFocus?: RefObject<HTMLElement | null>;
	/** `AlertDialog.Title`, `AlertDialog.Description`, `AlertDialog.Body`, `AlertDialog.Actions`. */
	children: ReactNode;
};

type PartProps = {
	/** Extra classes. */
	className?: string;
	/** What the part shows. */
	children: ReactNode;
};

/** The question, a heading. It names the dialog: put the figure that matters in it (« Add 99 people? »). */
export type AlertDialogTitleProps = PartProps;
/** One sentence under the title. It describes the dialog to a screen reader. */
export type AlertDialogDescriptionProps = PartProps;
/** What the question is about, when it is a list: it scrolls inside the window and the actions below it stay in sight. */
export type AlertDialogBodyProps = PartProps;
/** The row of buttons. Side by side from `md`; on a phone the main one is wider, on the right. */
export type AlertDialogActionsProps = PartProps;

/** A button that closes the dialog: it calls `onOpenChange(false)`. */
export type AlertDialogCloseProps = {
	/** The button to render (a `<Button />`): it gets the press. A plain button without it. */
	render?: ReactElement;
	/** Extra classes. */
	className?: string;
	/** The label. */
	children?: ReactNode;
};
