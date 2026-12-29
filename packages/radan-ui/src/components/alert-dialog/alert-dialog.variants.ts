// Classes valid on both platforms: no hover:, focus-visible: or color-mix() here (platform states live in the web file).

/** The dimmed page. It shares the layer of `Sheet` (`--sheet-layer`, 50): this one is portaled later, so it sits on top. */
export const alertDialogBackdrop =
	'fixed inset-0 z-(--sheet-layer,50) bg-black/40 transition-opacity duration-[var(--duration-backdrop,200ms)] data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:duration-100';

/** The window: centred, 440 px wide at most, never taller than the screen less a 16 px margin; the body takes the slack. */
export const alertDialogPopup =
	'fixed top-1/2 left-1/2 z-(--sheet-layer,50) flex max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-[440px] -translate-x-1/2 -translate-y-1/2 flex-col rounded-card bg-popover-surface p-[22px] text-popover-foreground shadow-popover outline-none transition-[opacity,scale] duration-[var(--duration-sheet-enter,200ms)] ease-[var(--surface-ease-enter,cubic-bezier(0.22,1,0.36,1))] data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-opacity motion-reduce:data-ending-style:scale-100 motion-reduce:data-starting-style:scale-100';

export const alertDialogTitle = 'shrink-0 text-lg leading-6 font-semibold';
export const alertDialogDescription = 'mt-1.5 shrink-0 text-sm text-muted-foreground';
/** The scrolling body: 270 px at most (38 % of the screen on a short one), whatever the number of rows: the window keeps its size. Hairlines show it can scroll. */
export const alertDialogBody =
	'mt-3.5 max-h-[min(270px,38dvh)] min-h-0 overflow-y-auto overscroll-contain border-y border-border py-3';
export const alertDialogActions = 'mt-5 grid shrink-0 grid-cols-[1fr_1.7fr] gap-2 md:flex md:justify-end';
