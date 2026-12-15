// Classes valid on both platforms: no hover:, focus-visible: or color-mix() here (platform states live in the web file).
// Every class is a static literal (Tailwind reads the source). Motion: the app's `--duration-*` / `--surface-ease-*`
// variables when it defines them (ShopKartOS does, per transition style), else these defaults; reduced motion = a plain fade.

/** The sheet's backdrop. */
export const sheetBackdrop =
	'fixed inset-0 z-50 bg-black/35 transition-opacity duration-[var(--duration-backdrop,200ms)] ease-[var(--surface-ease-enter,cubic-bezier(0.22,1,0.36,1))] data-ending-style:opacity-0 data-ending-style:ease-[var(--surface-ease-exit,cubic-bezier(0.4,0,1,1))] data-starting-style:opacity-0';

/** The sheet: rises from the bottom, 22 px top corners, the page's own surface. */
export const sheetPopup =
	'fixed inset-x-0 bottom-0 z-50 flex flex-col rounded-t-[22px] bg-background p-[6px_8px_calc(12px+env(safe-area-inset-bottom))] text-foreground shadow-[0_-12px_40px_-12px_rgb(0_0_0/30%)] outline-none transition-[translate,opacity] duration-[var(--duration-sheet-enter,320ms)] ease-[var(--surface-ease-enter,cubic-bezier(0.22,1,0.36,1))] data-ending-style:translate-y-full data-ending-style:duration-[var(--duration-sheet-exit,200ms)] data-ending-style:ease-[var(--surface-ease-exit,cubic-bezier(0.4,0,1,1))] data-starting-style:translate-y-full motion-reduce:duration-120 motion-reduce:data-ending-style:translate-y-0 motion-reduce:data-ending-style:opacity-0 motion-reduce:data-ending-style:duration-100 motion-reduce:data-starting-style:translate-y-0 motion-reduce:data-starting-style:opacity-0';

/** The grab zone: spans the sheet's width, a 4 px bar alone is too thin to catch. */
export const sheetGrab = '-mx-2 -mt-1.5 shrink-0 touch-none pt-2.5 pb-1.5 select-none';
export const sheetHandle = 'mx-auto h-1 w-9 rounded-full bg-border';
export const sheetScroll = 'flex min-h-0 flex-col overflow-y-auto';

export const sheetTitle = 'shrink-0 touch-none px-4 pt-1 text-lg font-semibold select-none';
export const sheetSubtitle = 'shrink-0 touch-none px-4 pt-0.5 pb-2 text-sm text-muted-foreground select-none';

/** The dropdown's surface (the theme's popover). */
export const dropdownPopup =
	'relative z-50 max-h-(--available-height) min-w-48 origin-(--transform-origin) overflow-x-hidden overflow-y-auto rounded-popover bg-popover-surface p-1 text-popover-foreground shadow-popover outline-none transition-opacity duration-[var(--duration-popover-enter,120ms)] ease-[var(--ease-enter,cubic-bezier(0.22,1,0.36,1))] data-ending-style:opacity-0 data-ending-style:duration-[var(--duration-popover-exit,100ms)] data-starting-style:opacity-0';
export const dropdownSubtitle = 'px-2 py-1.5 text-xs text-muted-foreground';
export const dropdownHeading = 'px-2 py-1.5 text-xs text-muted-foreground';
export const dropdownSeparator = '-mx-1 my-1 h-px bg-border';
export const sheetSeparator = 'mx-4 my-1 h-px shrink-0 bg-border';

/** One option row: 52 px in the sheet (touch), 32 px in the dropdown. The checked sheet row is ringed in the primary colour. */
export const sheetOptionBox =
	'flex h-13 w-full shrink-0 items-center gap-3.5 rounded-control px-4 text-left text-[15px]';
export const sheetOptionChecked = 'ring-2 ring-primary ring-inset';
export const dropdownOptionBox =
	'relative flex h-8 cursor-default items-center gap-2 rounded-md py-0 pr-2 pl-8 text-sm outline-hidden select-none';
export const optionDisabled = 'opacity-40';

export const optionIconSheet = 'flex shrink-0 text-muted-foreground [&>svg]:size-5';
export const optionIconDropdown = 'flex shrink-0 text-muted-foreground [&>svg]:size-4';
export const optionLabel = 'min-w-0 flex-1 truncate';
export const optionMeta = 'shrink-0 pl-3 text-[13px] text-muted-foreground';
