// Classes valid on both platforms: no hover:, focus-visible: or color-mix() here (platform states live in the web file).
// Every class is a static literal (Tailwind reads the source). Motion: the app's `--duration-*` / `--surface-ease-*`
// variables when it defines them (ShopKartOS does, per transition style), else these defaults; reduced motion = a plain fade.

/** The sheet's backdrop. Web: the backdrop and the sheet share one layer, the `--sheet-layer` variable (50 unless the app
 * sets it on `:root`: both are portaled to the body). */
export const sheetBackdrop =
	'fixed inset-0 z-(--sheet-layer,50) bg-black/35 transition-opacity duration-[var(--duration-backdrop,200ms)] ease-[var(--surface-ease-enter,cubic-bezier(0.22,1,0.36,1))] data-ending-style:opacity-0 data-ending-style:ease-[var(--surface-ease-exit,cubic-bezier(0.4,0,1,1))] data-starting-style:opacity-0';

/** The sheet: rises from the bottom, 22 px top corners, the page's own surface. The fill is the `--sheet-surface`
 * variable: an app changes the sheet's surface (and its header's) by setting it. */
export const sheetPopup =
	'fixed inset-x-0 bottom-0 z-(--sheet-layer,50) flex flex-col rounded-t-[22px] [--sheet-surface:var(--color-background)] bg-(--sheet-surface) p-[6px_8px_calc(12px+env(safe-area-inset-bottom))] text-foreground shadow-[0_-12px_40px_-12px_rgb(0_0_0/30%)] outline-none transition-[translate,opacity] duration-[var(--duration-sheet-enter,320ms)] ease-[var(--surface-ease-enter,cubic-bezier(0.22,1,0.36,1))] data-ending-style:translate-y-full data-ending-style:duration-[var(--duration-sheet-exit,200ms)] data-ending-style:ease-[var(--surface-ease-exit,cubic-bezier(0.4,0,1,1))] data-starting-style:translate-y-full motion-reduce:duration-120 motion-reduce:data-ending-style:translate-y-0 motion-reduce:data-ending-style:opacity-0 motion-reduce:data-ending-style:duration-100 motion-reduce:data-starting-style:translate-y-0 motion-reduce:data-starting-style:opacity-0';

/** `side="left"`: a drawer on the left, full height, closed by a drag left. The app gives the skin (`bg-*`, corners, shadow). */
export const sheetPopupLeft =
	'fixed inset-y-0 start-0 z-(--sheet-layer,50) flex max-w-[calc(100vw-48px)] touch-pan-y overflow-hidden outline-none **:touch-pan-y transition-[translate,opacity] duration-[var(--duration-nav-enter,320ms)] ease-[var(--surface-ease-enter,cubic-bezier(0.22,1,0.36,1))] data-ending-style:-translate-x-full data-ending-style:duration-[var(--duration-nav-exit,200ms)] data-ending-style:ease-[var(--surface-ease-exit,cubic-bezier(0.4,0,1,1))] data-starting-style:-translate-x-full motion-reduce:duration-120 motion-reduce:data-ending-style:translate-x-0 motion-reduce:data-ending-style:opacity-0 motion-reduce:data-ending-style:duration-100 motion-reduce:data-starting-style:translate-x-0 motion-reduce:data-starting-style:opacity-0';

/** The grab zone: spans the sheet's width, a 4 px bar alone is too thin to catch. */
export const sheetGrab = '-mx-2 -mt-1.5 shrink-0 touch-none pt-2.5 pb-1.5 select-none';
export const sheetHandle = 'mx-auto h-1 w-9 rounded-full bg-border';
export const sheetScroll = 'flex min-h-0 flex-col overflow-y-auto';

/** The header (`Sheet.Header`): the title row and the description, held at the top of the scrolling area (sticky) and
 * one swipe zone. Filled with `--sheet-surface`, so it stays opaque wherever it sits (inside a `<form>` too). Native
 * draws it above the scroll view. */
export const sheetHeader = 'sticky top-0 z-10 shrink-0 touch-none bg-(--sheet-surface) select-none';

export const sheetTitle = 'shrink-0 touch-none px-4 pt-1 text-lg font-semibold select-none';
export const sheetSubtitle = 'shrink-0 touch-none px-4 pt-0.5 pb-2 text-sm text-muted-foreground select-none';

// Native (react-native-css): no `fixed`, no CSS transition or `data-*-style`, no `touch-none` / `select-none`, no text
// inheritance from a View. `sheet.native.tsx` lays the backdrop and the surface out in a Modal, moves them with Animated
// (the same 320 ms enter / 200 ms exit and curves; a plain fade under reduced motion) and puts the type on each Text.

/** Native: the backdrop, filling the Modal (a Pressable inside the fading Animated.View). */
export const sheetNativeBackdrop = 'flex-1 bg-black/35';
/**
 * Native: the surface. It gives way (`shrink min-h-0`) to the Animated.View's `maxHeight`, so the scroll view inside
 * gets the room left and scrolls. The bottom inset comes from the app's `SafeAreaProvider` (react-native-css's); without one the
 * `calc()` does not resolve and `p-3` leaves the 12 px.
 */
export const sheetNativeSurface =
	'min-h-0 shrink flex-col rounded-t-[22px] bg-background p-3 px-2 pt-1.5 pb-[calc(12px+env(safe-area-inset-bottom,0px))] shadow-[0_-12px_40px_-12px_rgb(0_0_0/30%)]';
/** Native: the grab zone (the web's `sheetGrab` without `touch-none` / `select-none`). */
export const sheetNativeGrab = '-mx-2 -mt-1.5 shrink-0 pt-2.5 pb-1.5';
/** Native: the scroll view gives way to `maxHeight` (the web's `min-h-0 overflow-y-auto`). */
export const sheetNativeScroll = 'min-h-0 shrink grow-0';
/** Native: the title's Text (the web's `sheetTitle` type on the Text itself). */
export const sheetNativeTitle = 'px-4 pt-1 text-lg font-semibold text-foreground';
/** Native: the title's swipe zone; it gives way (cut by its Text's wrap) to a `Sheet.Close` beside it in a row. */
export const sheetNativeTitleZone = 'min-w-0 shrink';
/** Native: the description's Text. */
export const sheetNativeSubtitle = 'px-4 pt-0.5 pb-2 text-sm text-muted-foreground';
/** Native: the visible close button (`active:` is the press feedback, the web's `hover:bg-secondary`). */
export const sheetNativeClose = 'size-11 shrink-0 items-center justify-center rounded-control active:bg-secondary';
/** Native: one stroke of the drawn cross (no svg on native), turned ±45°. */
export const sheetNativeCrossStroke = 'absolute h-[2px] w-[15px] rounded-full bg-foreground';
