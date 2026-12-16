import { Dialog } from '@base-ui/react/dialog';
import type { HTMLAttributes, ReactNode } from 'react';

import { cn } from '../../lib/cn';
import { SheetContext, SheetPartsContext, useSheet, useSheetParts } from './sheet.context';
import type { SheetContentProps, SheetPartProps, SheetProps } from './sheet.contract';
import { useSheetDrag } from './sheet.drag';
import {
	sheetBackdrop,
	sheetGrab,
	sheetHandle,
	sheetPopup,
	sheetScroll,
	sheetSubtitle,
	sheetTitle,
} from './sheet.variants';

/**
 * A sheet that rises from the bottom: a real dialog (focus trapped, Escape and the backdrop close it, focus returns to
 * the trigger, the page's scroll locked). Controlled: `open` / `onOpenChange`. Compose `Sheet.Trigger` (optional) and
 * `Sheet.Content` (`Title`, `Description`, then anything). Swiping the handle, the title or the description down closes it.
 */
const SheetRoot = ({ open, onOpenChange, children }: SheetProps) => (
	<SheetContext value={{ close: () => onOpenChange(false) }}>
		<Dialog.Root open={open} onOpenChange={(next) => onOpenChange(next)}>
			{children}
		</Dialog.Root>
	</SheetContext>
);

/** Opens the sheet. `render={<Button … />}` (or any element) is the button; without it a plain `<button>`. */
const SheetTrigger = (props: Dialog.Trigger.Props) => <Dialog.Trigger data-slot="sheet-trigger" {...props} />;

type SheetContentWebProps = SheetContentProps & Omit<HTMLAttributes<HTMLDivElement>, keyof SheetContentProps>;

/** The surface: backdrop, handle, then `children` scrolling inside `maxHeight`. Extra props land on the popup. */
const SheetContent = ({
	title,
	className,
	maxHeight = '80vh',
	closeLabel = 'Close',
	style,
	children,
	...props
}: SheetContentWebProps) => {
	const { close } = useSheet();
	const { popupRef, backdropRef, handlers } = useSheetDrag(close);
	return (
		<Dialog.Portal>
			{/* Rendered even when nested (a sheet opened from a drawer): Base UI skips a nested dialog's backdrop otherwise. */}
			<Dialog.Backdrop ref={backdropRef} forceRender className={sheetBackdrop} />
			<Dialog.Popup
				ref={popupRef}
				data-slot="sheet-content"
				{...props}
				aria-label={title}
				// The focus goes to the sheet itself, not to its first control (the keyboard-only close button).
				initialFocus={popupRef}
				style={{ ...style, maxHeight }}
				className={cn(sheetPopup, className)}
			>
				<SheetPartsContext value={{ handlers, title }}>
					<div {...handlers} className={sheetGrab}>
						<div aria-hidden className={sheetHandle} />
					</div>
					<div className={sheetScroll}>{children}</div>
					{/* No visible x, as in a native sheet: swipe, backdrop or Escape close it. The button is for screen readers and shows when a keyboard reaches it. */}
					<Dialog.Close
						aria-label={closeLabel}
						className="sr-only rounded-control focus-visible:not-sr-only focus-visible:flex focus-visible:h-11 focus-visible:items-center focus-visible:justify-center focus-visible:ring-2 focus-visible:ring-ring"
					>
						{closeLabel}
					</Dialog.Close>
				</SheetPartsContext>
			</Dialog.Popup>
		</Dialog.Portal>
	);
};

/** The title: draws `Content`'s `title` unless given children; a swipe zone. */
const SheetTitle = ({ className, children }: SheetPartProps) => {
	const { handlers, title } = useSheetParts();
	return (
		<Dialog.Title {...handlers} className={cn(sheetTitle, className)}>
			{children ?? title}
		</Dialog.Title>
	);
};

/** A muted line under the title; a swipe zone. */
const SheetDescription = ({ className, children }: SheetPartProps) => (
	<Dialog.Description {...useSheetParts().handlers} className={cn(sheetSubtitle, className)}>
		{children}
	</Dialog.Description>
);

export type SheetCloseProps = {
	/** The accessible name (required: the button shows only an icon). Translate it in the app. */
	label: string;
	className?: string;
	/** The icon; a cross by default. */
	children?: ReactNode;
};

/** A visible close button for a header: compose it in `Content` beside the title, in a flex row (see the catalog). */
const SheetClose = ({ label, className, children }: SheetCloseProps) => (
	<Dialog.Close
		aria-label={label}
		className={cn(
			'flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-control outline-none hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring [&>svg]:size-5',
			className,
		)}
	>
		{children ?? (
			<svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
				<path d="M6 6l12 12M18 6L6 18" />
			</svg>
		)}
	</Dialog.Close>
);

/** `Sheet` holds the open state; `.Trigger` opens it; `.Content` is the surface holding `.Title`, `.Description` and your content. */
export const Sheet = Object.assign(SheetRoot, {
	Trigger: SheetTrigger,
	Content: SheetContent,
	Title: SheetTitle,
	Description: SheetDescription,
	Close: SheetClose,
});

export type { SheetContentProps, SheetPartProps, SheetProps } from './sheet.contract';
