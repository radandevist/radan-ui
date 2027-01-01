// The sheet's own classes live in ../sheet/sheet.variants.
// Classes valid on both platforms: no hover:, focus-visible: or color-mix() here (platform states live in the web file).
// Every class is a static literal (Tailwind reads the source). Motion: the app's `--duration-*` / `--surface-ease-*`
// variables when it defines them (ShopKartOS does, per transition style), else these defaults; reduced motion = a plain fade.

/** The dropdown's surface (the theme's popover). Its layer is the `--menu-layer` variable, else
 * `--sheet-layer` (a menu opened in a raised sheet stays above it), else 50. */
export const dropdownPopup =
	'relative z-(--menu-layer,var(--sheet-layer,50)) max-h-(--available-height) min-w-48 origin-(--transform-origin) overflow-x-hidden overflow-y-auto rounded-popover bg-popover-surface p-1 text-popover-foreground shadow-popover outline-none transition-opacity duration-[var(--duration-popover-enter,120ms)] ease-[var(--ease-enter,cubic-bezier(0.22,1,0.36,1))] data-ending-style:opacity-0 data-ending-style:duration-[var(--duration-popover-exit,100ms)] data-starting-style:opacity-0';
export const dropdownSubtitle = 'px-2 py-1.5 text-xs text-muted-foreground';
export const dropdownHeading = 'px-2 py-1.5 text-xs text-muted-foreground';
export const dropdownSeparator = '-mx-1 my-1 h-px bg-border';
/** A group's head line in the sheet (and on native): the dropdown's muted line, on the sheet's 16 px sides. */
export const sheetHeading = 'px-4 pt-3 pb-1 text-xs text-muted-foreground';
export const sheetSeparator = 'mx-4 my-1 h-px shrink-0 bg-border';

/** One option row: 52 px in the sheet (touch), 32 px in the dropdown. The checked sheet row is ringed in the primary colour. */
export const sheetOptionBox =
	'flex h-13 w-full shrink-0 items-center gap-3.5 rounded-control px-4 text-start text-[15px]';
export const sheetOptionChecked = 'ring-2 ring-primary ring-inset';
export const dropdownOptionBox =
	'relative flex h-8 cursor-default items-center gap-2 rounded-md py-0 pr-2 pl-8 text-sm outline-none select-none';
export const optionDisabled = 'opacity-40';

export const optionIconSheet = 'flex shrink-0 text-muted-foreground [&>svg]:size-5';
export const optionIconDropdown = 'flex shrink-0 text-muted-foreground [&>svg]:size-4';
export const optionLabel = 'min-w-0 flex-1 truncate';
export const optionMeta = 'shrink-0 pl-3 text-[13px] text-muted-foreground';

// Native (react-native-css): there is no `md` breakpoint, the menu is always the sheet (docs/rules/mobile-native.md).
// No `truncate`, no `[&>svg]`, no text inheritance from a View, `flex` is a column: `responsive-menu.native.tsx` adds
// `flex-row` to the row, cuts the label with `numberOfLines={1}`, puts the type below on each Text and gives the glyph
// its size and colour itself. `active:` is the press feedback (the web's `hover:bg-secondary`).

/** Native: the option's label Text: 15 px on a 20 px line (in px: `leading-5` is multiplied by the font size). */
export const optionNativeLabel = 'min-w-0 flex-1 text-[15px] leading-[20px] text-foreground';
/** Native: the meta Text, 13 px muted, never shrinks. */
export const optionNativeMeta = 'shrink-0 pl-3 text-[13px] leading-[20px] text-muted-foreground';
/** Native: the 20 px icon slot (the glyph gets `size-full` and the muted colour). */
export const optionNativeIcon = 'size-5 shrink-0';
/**
 * Native: the check's 18 px slot and its glyph, drawn (no svg): two 2.5 px strokes of a turned L. `dark:` follows the
 * app's colour scheme (the system or NativeWind's `colorScheme.set`), not a `.dark` wrapper View.
 */
export const optionNativeCheck = 'size-[18px] shrink-0 items-center justify-center';
export const optionNativeCheckStroke =
	'mb-[3px] h-[11px] w-[6px] rotate-45 border-r-[2.5px] border-b-[2.5px] border-foreground dark:border-primary';

/**
 * Items (web only, a grid: icon, label over description, meta; a disabled one dims its icon, label and meta, never the reason). Their geometry and states live in responsive-menu.web.tsx;
 * what both surfaces share is here. The label wraps (a long action name is read whole), the row grows with it.
 */
export const itemLabel = 'col-start-2 min-w-0 break-words group-aria-disabled/item:opacity-40';
export const itemDescription = 'col-start-2 row-start-2 min-w-0 break-words text-xs text-muted-foreground';
export const itemMeta =
	'col-start-3 row-span-2 row-start-1 shrink-0 ps-3 text-[13px] text-muted-foreground group-aria-disabled/item:opacity-40';
/** The native description: a muted 12 px line under the label. */
export const itemNativeDescription = 'text-xs leading-[16px] text-muted-foreground';
/** Native: a group's head line, 12 px on a 16 px line (in px, see above). */
export const sheetNativeHeading = 'px-4 pt-3 pb-1 text-xs leading-[16px] text-muted-foreground';

/** The row of a checkbox item: an item's grid with one more column at the end for the box. */
export const checkboxItemGrid = 'grid-cols-[auto_minmax(0,1fr)_auto_auto]';
/** The box of a checkbox item, in the last column, level with the label; it dims with a disabled row. */
export const checkboxItemBox =
	'col-start-4 row-span-2 row-start-1 ms-3 group-aria-disabled/item:opacity-50 group-data-highlighted/item:forced-colors:border-[HighlightText] group-data-highlighted/item:forced-colors:data-checked:border-[HighlightText]';
/** Native: the drawn tick of the box (two strokes of a turned L) in the primary's foreground. */
export const checkboxNativeStroke =
	'mb-[2px] h-[9px] w-[5px] rotate-45 border-r-2 border-b-2 border-primary-foreground';
