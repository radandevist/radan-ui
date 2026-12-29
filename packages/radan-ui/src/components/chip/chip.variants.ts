// Classes valid on both platforms: no hover:, focus-visible: or color-mix() here (platform states live in the web file).

/**
 * The chip: 32 px high, a hairline, the primary tint (a choice that was made, as the selected thing is in the rest of the library), a soft rectangle with a 9 px corner. The touch target is 44 px high through an invisible band above and
 * below (the `before:` box), so a row of chips keeps its look and a thumb still hits it.
 */
export const chip =
	'relative flex min-h-8 max-w-full min-w-0 items-center gap-1.5 rounded-[9px] border border-primary/60 bg-primary/15 px-2 text-[13px] leading-5 font-medium text-foreground before:absolute before:inset-x-0 before:-inset-y-[7px] before:content-[""]';
/** A chip that switches a view (`pressed` given, on or off): neutral, so it does not read as a choice. */
export const chipToggle = 'border-border bg-popover-surface';
/** The same switched on: the strongest fill, the page's text colour turned over it. */
export const chipPressed = 'border-foreground bg-foreground text-background';
export const chipLabel = 'min-w-0 truncate';
export const chipRemove = 'size-3.5 shrink-0';
