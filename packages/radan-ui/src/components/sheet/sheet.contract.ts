import type { ComponentPropsWithoutRef, ReactElement, ReactNode } from 'react';

export type SheetProps = {
	/** Whether the sheet is open. */
	open: boolean;
	/** Called with the next state when the sheet asks to open or close: a press on the trigger, the backdrop, the close button, a swipe down, Escape (web). */
	onOpenChange: (open: boolean) => void;
	/** `Sheet.Trigger` (optional), then `Sheet.Content`. */
	children: ReactNode;
};

/** The button that opens the sheet. Optional: any other control can call `onOpenChange(true)`. */
export type SheetTriggerProps = {
	/** The element that opens the sheet, usually a `<Button />`: it gets the press. Without it the trigger is a plain button. */
	render?: ReactElement;
	/** Extra classes. */
	className?: string;
	/** The label of the button, or the label that replaces the one of `render`. */
	children?: ReactNode;
};

/**
 * What only the native `Sheet.Trigger` takes.
 * @platform native
 */
export type SheetTriggerNativeOnlyProps = {
	/** The name a screen reader says, when `children` is not text. */
	accessibilityLabel?: string;
};

/** The surface of the sheet: a backdrop, a handle, then the content, which scrolls when it is taller than `maxHeight`. */
export type SheetContentProps = {
	/** The accessible name of the sheet (required, so it is always named); a bare `<Sheet.Title />` draws it. */
	title: string;
	/**
	 * Classes for the sheet's surface. Web: to change the layer of the sheet and its backdrop together, set the
	 * `--sheet-layer` variable on `:root` (default 50; the `ResponsiveMenu` dropdown follows it), not a `z-*` class here, which would leave the backdrop behind.
	 */
	className?: string;
	/**
	 * The sheet's tallest height (a CSS length): its content scrolls beyond it.
	 * @default '80vh'
	 */
	maxHeight?: string;
	/**
	 * The accessible name of the close button, shown only to a keyboard user. Translate it in the app.
	 * @default 'Close'
	 */
	closeLabel?: string;
	/** The title, the content, and optionally a `Sheet.Header`. */
	children: ReactNode;
};

/**
 * What only the web `Sheet.Content` takes.
 * @platform web
 */
export type SheetContentWebOnlyProps = Omit<ComponentPropsWithoutRef<'div'>, keyof SheetContentProps> & {
	/**
	 * Where the surface comes from. `left` is a full-height drawer: no handle, no scroll box of its own, closed by a swipe
	 * left; the app gives it a background and its content. Left to right only.
	 * @default 'bottom'
	 */
	side?: 'bottom' | 'left';
	/**
	 * Where the focus goes when the sheet closes, for a sheet opened by something other than its `Sheet.Trigger`: an
	 * element, or `false` to leave it where it is (on a dialog the action opened).
	 * @default the element that had the focus when it opened
	 */
	finalFocus?: () => HTMLElement | false | null;
};

/**
 * What only the native `Sheet.Content` takes.
 * @platform native
 */
export type SheetContentNativeOnlyProps = {
	/** An id for tests. */
	testID?: string;
};

export type SheetPartProps = {
	/** Extra classes. */
	className?: string;
	/** What the part shows. */
	children?: ReactNode;
};

/** The name of the sheet. Without children it draws the `title` of `Sheet.Content`. Dragging it down closes the sheet. */
export type SheetTitleProps = SheetPartProps;

/** A muted line under the title. Dragging it down closes the sheet. */
export type SheetDescriptionProps = SheetPartProps;

/** Holds the title row (`Sheet.Title`, `Sheet.Close`) and the description above the scrolling content. Dragging it down closes the sheet. */
export type SheetHeaderProps = SheetPartProps;

/** A visible close button with an icon only: put it in `Sheet.Header`, beside the title. */
export type SheetCloseProps = {
	/** The accessible name (required: the button shows only an icon). Translate it in the app. */
	label: string;
	/** Extra classes. */
	className?: string;
	/** The icon; a cross by default. */
	children?: ReactNode;
};
