// The boxes of the frame, shared by each part and its skeleton. No hover: or focus-visible: here (they live in the web file).

/** Printed, the frame grows with the page and only the bar and the page are left: else one sheet holds what the screen did.
 * `overflow-clip`, not `hidden`: a hidden box still scrolls for a focus or a #hash, and the whole frame would slide. */
export const shellRoot =
	'flex min-h-dvh bg-background md:h-dvh md:min-h-0 md:overflow-clip print:h-auto print:overflow-visible';

/** Above the panel, which slides under it. It scrolls by itself in a short window. */
export const shellRail =
	'relative z-(--rail-layer,1) hidden w-14 shrink-0 flex-col items-center gap-2 overflow-y-auto border-e border-border bg-sidebar py-3 [scrollbar-width:none] md:flex print:hidden';
/** The same column in the phone drawer: always there, the drawer is the one that shows or hides. */
export const shellRailInDrawer =
	'relative flex w-14 shrink-0 flex-col items-center gap-2 overflow-y-auto border-e border-border bg-sidebar py-3 [scrollbar-width:none]';
export const shellRailHome =
	'mb-2 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground shadow-primary-raised';
export const shellRailItem =
	'relative flex size-11 shrink-0 items-center justify-center rounded-lg text-sidebar-foreground md:size-8 [&_svg]:size-4';
export const shellRailBadge =
	'absolute -end-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-primary px-1 text-[10px] leading-none font-semibold text-primary-foreground tabular-nums';
export const shellTooltip =
	'max-w-xs rounded-lg bg-popover-surface px-2.5 py-1.5 text-xs text-popover-foreground shadow-popover transition-opacity duration-[var(--duration-popover-enter,120ms)] data-ending-style:opacity-0 data-starting-style:opacity-0';

const panel =
	'relative hidden w-[247px] shrink-0 flex-col overflow-y-auto border-e border-border bg-sidebar transition-[margin-inline-start,opacity,visibility] duration-[320ms,240ms,320ms] ease-[var(--ease-enter,cubic-bezier(0.22,1,0.36,1))] motion-reduce:transition-none md:flex print:hidden';
/** Closed: under the rail by exactly its own width, then `invisible`, which takes its links out of the tab order. */
export const shellPanel = (open: boolean) => (open ? panel : `${panel} invisible -ms-[247px] opacity-0`);
/** The panel in the phone drawer: open, no slide; it gives way on a window barely wider than the rail. */
export const shellPanelInDrawer =
	'flex w-[247px] max-w-[calc(100vw-104px)] shrink-0 flex-col overflow-y-auto border-e border-border bg-sidebar';
export const shellPanelGroup = 'flex flex-col border-b border-border px-4 py-2';
export const shellPanelTitle = 'flex h-8 items-center px-2 font-mono text-sm font-medium text-sidebar-foreground';
export const shellPanelItem =
	'flex h-11 shrink-0 items-center gap-2 rounded-lg px-2 text-start text-sm text-sidebar-foreground md:h-8 [&_svg]:size-4 [&_svg]:shrink-0 [&>span]:truncate';
export const shellPanelCount = 'ms-auto shrink-0 text-xs tabular-nums';

/** The entry of the page on screen, in the rail and in the panel. */
export const shellActive = 'bg-sidebar-accent font-medium text-sidebar-accent-foreground shadow-raised-control';

export const shellBody = 'flex min-w-0 flex-1 flex-col md:min-h-0';
export const shellTopBar = 'md:h-17';
export const shellPanelToggle =
	'-ms-1 flex size-8 shrink-0 items-center justify-center rounded-lg max-md:hidden [&_svg]:size-4';
/**
 * A plain block, so a tall table inside grows instead of shrinking to the height left. `relative`: what is absolute inside
 * scrolls with the page. `will-change` is about its scroll only, and its opaque background keeps the text crisp.
 */
export const shellMain =
	'min-w-0 md:relative md:min-h-0 md:flex-1 md:overflow-y-auto md:bg-background md:will-change-scroll md:[scrollbar-gutter:stable] print:overflow-visible';

/** The phone drawer: the sidebar's colour, 14 px corners, clear of the status bar, the home bar and a notch in landscape. */
export const shellDrawer =
	'rounded-r-[14px] bg-sidebar pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] shadow-xl';
