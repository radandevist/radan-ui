// Classes valid on both platforms: no hover:, focus-visible: or color-mix() here (platform states live in the web files).
// One horizontal measure for every zone, so the pictures of the rows start on the left edge of the search box and the icons
// of the rows, « Choose all » and « Remove all » end on its right edge: 16 px on a phone, 22 px from md.
export const addPanelX = 'px-4 md:px-[22px]';

/**
 * The surface: a bottom sheet 92 % high below `md`, a 480 px drawer on the right from `md`. It shares the layer of `Sheet`
 * (`--sheet-layer`, 50). Both come in along their own edge; reduced motion is a plain fade.
 */
export const addPanelPopup =
	'fixed inset-x-0 bottom-0 z-(--sheet-layer,50) flex h-[92dvh] flex-col rounded-t-[22px] bg-popover-surface text-popover-foreground shadow-[0_-12px_40px_-12px_rgb(0_0_0/30%)] outline-none transition-[translate,opacity] duration-[var(--duration-sheet-enter,320ms)] ease-[var(--surface-ease-enter,cubic-bezier(0.22,1,0.36,1))] data-ending-style:translate-y-full data-ending-style:duration-[var(--duration-sheet-exit,200ms)] data-ending-style:ease-[var(--surface-ease-exit,cubic-bezier(0.4,0,1,1))] data-starting-style:translate-y-full md:inset-y-0 md:inset-e-0 md:inset-s-auto md:h-auto md:w-[480px] md:rounded-none md:shadow-[-12px_0_40px_-12px_rgb(0_0_0/30%)] md:data-ending-style:translate-x-full md:data-ending-style:translate-y-0 md:data-starting-style:translate-x-full md:data-starting-style:translate-y-0 md:rtl:data-ending-style:-translate-x-full md:rtl:data-starting-style:-translate-x-full motion-reduce:duration-120 motion-reduce:data-ending-style:translate-x-0 motion-reduce:data-ending-style:translate-y-0 motion-reduce:data-ending-style:opacity-0 motion-reduce:data-starting-style:translate-x-0 motion-reduce:data-starting-style:translate-y-0 motion-reduce:data-starting-style:opacity-0';

/** The grab zone of the bottom sheet (a swipe down closes it). Not shown from `md`. */
export const addPanelGrab = 'shrink-0 touch-none pt-2.5 pb-1.5 select-none md:hidden';
export const addPanelHandle = 'mx-auto h-1 w-9 rounded-full bg-border';

export const addPanelHeader = `flex shrink-0 items-start gap-3 pt-1 pb-3 md:pt-5 [@media(max-height:480px)]:pt-2 [@media(max-height:480px)]:pb-2 ${addPanelX}`;
export const addPanelTitle = 'text-[17px] leading-6 font-semibold';
export const addPanelDescription = 'mt-1 text-sm text-muted-foreground [@media(max-height:480px)]:hidden';
/** The cross: from `md` only, 36 px; below, a keyboard user still reaches it (it shows on focus: the web file adds that). */
export const addPanelClose =
	'sr-only flex shrink-0 cursor-pointer items-center justify-center rounded-control md:not-sr-only md:size-9 [&>svg]:size-5';

/** The search box: the library's field (`inputField`) with the icon and the clear button inside. */
export const addPanelSearchZone = `shrink-0 pb-3 [@media(max-height:480px)]:pb-2 ${addPanelX}`;
/** The chosen items: one line, never wraps. */
export const addPanelChosenLine = `flex shrink-0 items-center gap-1.5 pb-3 [@media(max-height:480px)]:pb-2 ${addPanelX}`;
/** The text buttons (« Choose all », « Remove all »): 13 px, underlined, flush with the right edge, a 44 px target through the band above and below. */
export const addPanelTextButton =
	'relative h-8 shrink-0 px-0 text-[13px] font-semibold text-secondary-foreground underline decoration-border decoration-2 underline-offset-4 before:absolute before:inset-x-0 before:-inset-y-[7px] before:content-[""]';

/** The scrolling box under the search zone. */
export const addPanelScroll = `min-h-0 flex-1 overflow-y-auto overscroll-contain border-t border-border pb-2 ${addPanelX}`;
export const addPanelCaption =
	'flex min-h-11 [@media(max-height:480px)]:min-h-8 items-center justify-between gap-2 text-[13px] text-muted-foreground';
export const addPanelHint = 'flex min-h-11 items-center text-[13px] text-muted-foreground';

export const addPanelRow = 'group flex min-h-14 w-full min-w-0 items-center gap-2.5 py-1.5 text-start outline-none';
export const addPanelPicture = (frame: 'circle' | 'square' = 'circle') =>
	`flex size-8 shrink-0 items-center justify-center overflow-hidden [&>*]:size-full [&>img]:object-cover ${frame === 'square' ? 'rounded-lg' : 'rounded-full'}`;
export const addPanelName = 'block truncate text-[15px] leading-5 font-medium text-foreground';
/**
 * The note under the second line of a row: it wraps, never cut (a cut note hides what to do about it). One part, three
 * tones: the refusal after a save (`destructive`), the reason a row cannot be chosen (`muted`) and a warning on a row that
 * can still be chosen (`warning`). Colour is never alone: the text says the problem.
 */
export const addPanelNote = (tone: 'destructive' | 'muted' | 'warning') =>
	`block text-[13px] leading-5 break-words ${{ destructive: 'text-destructive', muted: 'text-muted-foreground', warning: 'text-status-warning' }[tone]}`;
export const addPanelDetail = 'block truncate text-[13px] leading-5 text-muted-foreground';
/** The icon button at the end of a row: 44 px on a phone, 36 px from `md`, transparent, no text. */
export const addPanelIcon =
	'flex size-11 shrink-0 items-center justify-center rounded-control text-muted-foreground transition-colors md:size-9 [&_svg]:size-5';

export const addPanelState = 'flex flex-col items-center gap-1 px-5 py-12 text-center text-sm text-muted-foreground';

export const addPanelFooter = `grid shrink-0 grid-cols-[1fr_1.6fr] gap-2 border-t border-border py-3 pb-[calc(12px+env(safe-area-inset-bottom))] md:flex md:justify-end md:pb-3.5 [@media(max-height:480px)]:py-2 [@media(max-height:480px)]:pb-[calc(8px+env(safe-area-inset-bottom))] ${addPanelX}`;
