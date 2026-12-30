import { Dialog } from '@base-ui/react/dialog';

import { cn } from '../../lib/cn';
import { keepOpenOnDoubleClick } from '../../lib/double-click-press';
import {
	SheetContext,
	SheetInHeaderContext,
	SheetPartsContext,
	useInSheetHeader,
	useSheet,
	useSheetParts,
} from './sheet.context';
import type {
	SheetCloseProps,
	SheetContentProps,
	SheetContentWebOnlyProps,
	SheetDescriptionProps,
	SheetHeaderProps,
	SheetProps,
	SheetTitleProps,
} from './sheet.contract';
import { useSheetDrag } from './sheet.drag';
import {
	sheetBackdrop,
	sheetGrab,
	sheetHandle,
	sheetHeader,
	sheetPopup,
	sheetPopupLeft,
	sheetScroll,
	sheetSubtitle,
	sheetTitle,
} from './sheet.variants';

/**
 * A sheet that rises from the bottom: a real dialog (focus trapped, Escape and the backdrop close it, focus returns to
 * the trigger, the page's scroll locked). Controlled: `open` / `onOpenChange`. Compose `Sheet.Trigger` (optional) and
 * `Sheet.Content` (`Sheet.Header` holding `Title`, a `Close` and `Description`, then anything). Swiping the handle or the
 * header down closes it.
 */
const SheetRoot = ({ open, onOpenChange, children }: SheetProps) => (
	<SheetContext value={{ close: () => onOpenChange(false) }}>
		<Dialog.Root
			open={open}
			onOpenChange={(next, details) => {
				if (!keepOpenOnDoubleClick(details)) {
					onOpenChange(next);
				}
			}}
		>
			{children}
		</Dialog.Root>
	</SheetContext>
);

/** Opens the sheet. `render={<Button … />}` (or any element) is the button; without it a plain `<button>`. */
const SheetTrigger = (props: Dialog.Trigger.Props) => <Dialog.Trigger data-slot="sheet-trigger" {...props} />;

type SheetContentWebProps = SheetContentProps & SheetContentWebOnlyProps;

/** The surface: backdrop, handle, then `children` scrolling inside `maxHeight`. Extra props land on the popup. */
const SheetContent = ({
	title,
	className,
	maxHeight = '80vh',
	closeLabel = 'Close',
	side = 'bottom',
	style,
	children,
	...props
}: SheetContentWebProps) => {
	const { close } = useSheet();
	const left = side === 'left';
	const { popupRef, backdropRef, handlers } = useSheetDrag(close, left ? 'x' : 'y');
	return (
		<Dialog.Portal>
			{/* Rendered even when nested (a sheet opened from a drawer): Base UI skips a nested dialog's backdrop otherwise. */}
			<Dialog.Backdrop ref={backdropRef} forceRender data-slot="sheet-backdrop" className={sheetBackdrop} />
			<Dialog.Popup
				ref={popupRef}
				data-slot="sheet-content"
				{...(left ? handlers : {})}
				{...props}
				aria-label={title}
				// The focus goes to the sheet itself, not to its first control (the keyboard-only close button).
				initialFocus={popupRef}
				style={left ? style : { ...style, maxHeight }}
				className={cn(left ? sheetPopupLeft : sheetPopup, className)}
			>
				<SheetPartsContext value={{ handlers, title }}>
					{left ? (
						children
					) : (
						<>
							<div {...handlers} className={sheetGrab}>
								<div aria-hidden className={sheetHandle} />
							</div>
							<div className={sheetScroll}>{children}</div>
						</>
					)}
					{/* No visible x, as in a native sheet: swipe, backdrop or Escape close it. The button is for screen readers and shows when a keyboard reaches it. */}
					<Dialog.Close
						aria-label={closeLabel}
						className={cn(
							'sr-only rounded-control focus-visible:not-sr-only focus-visible:flex focus-visible:h-11 focus-visible:items-center focus-visible:justify-center focus-visible:ring-2 focus-visible:ring-ring',
							// A drawer has no row for it: it shows over the corner, and takes no width.
							left &&
								'focus-visible:absolute focus-visible:top-2 focus-visible:right-2 focus-visible:z-[2] focus-visible:bg-background focus-visible:px-3',
						)}
					>
						{closeLabel}
					</Dialog.Close>
				</SheetPartsContext>
			</Dialog.Popup>
		</Dialog.Portal>
	);
};

/** The title: draws `Content`'s `title` unless given children; a swipe zone. */
const SheetTitle = ({ className, children }: SheetTitleProps) => {
	const { handlers, title } = useSheetParts();
	const inHeader = useInSheetHeader();
	return (
		<Dialog.Title {...(inHeader ? {} : handlers)} className={cn(sheetTitle, className)}>
			{children ?? title}
		</Dialog.Title>
	);
};

/** A muted line under the title; a swipe zone. */
const SheetDescription = ({ className, children }: SheetDescriptionProps) => {
	const { handlers } = useSheetParts();
	const inHeader = useInSheetHeader();
	return (
		<Dialog.Description {...(inHeader ? {} : handlers)} className={cn(sheetSubtitle, className)}>
			{children}
		</Dialog.Description>
	);
};

/**
 * The sheet's header: the title row (`Title`, a `Close` beside it) and the `Description`, held at the top while the rest
 * scrolls (native draws it above its scroll view), and one swipe zone: a pull down anywhere in it closes the sheet, its
 * ✕ keeps its click. `Title` / `Description` outside a `Header` still work, each its own swipe zone.
 */
const SheetHeader = ({ className, children }: SheetHeaderProps) => (
	<div data-slot="sheet-header" {...useSheetParts().handlers} className={cn(sheetHeader, className)}>
		<SheetInHeaderContext value>{children}</SheetInHeaderContext>
	</div>
);

/** A visible close button for the header: compose it in `Sheet.Header` beside the title, in a flex row (see the catalog). */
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
	Header: SheetHeader,
});

export type {
	SheetCloseProps,
	SheetContentProps,
	SheetContentWebOnlyProps,
	SheetDescriptionProps,
	SheetHeaderProps,
	SheetPartProps,
	SheetProps,
	SheetTitleProps,
	SheetTriggerProps,
} from './sheet.contract';
