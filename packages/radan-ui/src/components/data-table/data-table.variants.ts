// Classes valid on both platforms: no hover:, focus-visible: or color-mix() here (the states live in the .web files).
/** The `<table>` of every part: fixed layout, separated borders. */
export const table = 'w-full table-fixed border-separate border-spacing-0 text-sm';
/** The frame from md: it fills the height left; `overflow-clip` rounds the corners without becoming the sticky box;
 * `isolate` keeps the layers of its pinned parts inside it, never above the page's own. */
export const frame =
	'isolate hidden min-h-[320px] flex-1 flex-col overflow-clip rounded-card border border-border bg-background md:flex';
/** The pinned header and totals: narrower than the frame by the rows' vertical scrollbar, so the columns stay aligned. */
export const besideScrollbar = 'mr-(--table-scrollbar,0px)';
/** The header cell, shared by the real head and its skeleton. */
export const headCell =
	'sticky top-0 z-3 h-10 truncate border-r border-b border-border bg-background px-2 text-left font-medium last:border-r-0';
/** The pinned totals cell, shared by the real footer and its skeleton. */
export const footCell =
	'truncate border-t border-r border-border bg-background px-2 last:border-r-0 first:sticky first:left-0 first:z-1';
/** The first column stays pinned left. */
export const pinnedFirst = 'first:sticky first:left-0 first:z-2';
/** A plain row's cell. */
export const rowCell = 'truncate border-r border-b border-border bg-background px-2 last:border-r-0';
/** A group's head cell: no bottom border here, the row adds it while the lines are folded. */
export const groupCell = 'overflow-hidden border-r border-border bg-card px-2 whitespace-nowrap last:border-r-0';
/** A line's `td`: the card colour behind the inset's gutter. */
export const lineCell = 'bg-card p-0 whitespace-nowrap align-top';
/** One line's 44 px block, drawing the inset (the caller's positions add gutter, corners and separators). */
export const lineBlock =
	'flex h-11 min-w-0 items-center gap-2 overflow-hidden border-r border-b border-border bg-background px-2';
/** The 40 px closing row of a group (the "show more" row). */
export const footBlock = 'h-10 min-w-0 border-b border-border bg-background';
/** A row's height class by `rowHeight` (literal classes, so Tailwind sees them). */
export const rowHeights = { 44: 'h-11', 48: 'h-12', 52: 'h-13', 56: 'h-14' } as const;
