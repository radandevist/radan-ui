// The sheet's own classes live in ../sheet/sheet.variants.
// Classes valid on both platforms: no hover:, focus-visible: or color-mix() here (platform states live in the web file).
// Every class is a static literal (Tailwind reads the source). Motion: the app's `--duration-*` / `--surface-ease-*`
// variables when it defines them (ShopKartOS does, per transition style), else these defaults; reduced motion = a plain fade.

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
