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
