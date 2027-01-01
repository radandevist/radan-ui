// Classes valid on both platforms: no hover:, focus-visible: or color-mix() here (platform states live in the web file).

/** The box: 16 px, a soft 5 px corner, a 1 px edge of the text colour at 20 % on the `field` fill; ticked or dashed it turns primary. */
export const checkbox =
	'flex size-4 shrink-0 items-center justify-center rounded-[5px] border border-foreground/20 bg-field text-primary-foreground data-checked:border-primary data-checked:bg-primary data-indeterminate:border-primary data-indeterminate:bg-primary';

/** Forced colours: a system-coloured edge, a `Highlight` fill when checked. Shared with the box drawn in a menu row. */
export const checkboxForcedColours =
	'forced-colors:border-[ButtonText] forced-colors:data-checked:border-[Highlight] forced-colors:data-checked:bg-[Highlight] forced-colors:data-checked:text-[HighlightText] forced-colors:data-indeterminate:bg-[Highlight] forced-colors:data-indeterminate:text-[HighlightText]';

/**
 * The touch band: on a touch screen the box reaches 44 x 44 px around itself (`after:` insets start inside the 1 px
 * border: 15 px each side). Inside a `<label>` the label is the target, so the band is hidden. Elsewhere keep the box in a row at least 44 px high; in a denser row, hide the band with `after:hidden`.
 */
export const checkboxTouch = 'pointer-coarse:after:-inset-[15px] in-[label]:after:hidden';

/** The tick or the dash. */
export const checkboxMark = 'size-3.5';

/** The row: box on the left (both lines tall), label then description on the right. */
export const checkboxField = 'grid grid-cols-[auto_1fr] items-start gap-x-2.5';
/** The box inside a `Checkbox.Field`: first column, level with the label's first line. */
export const checkboxFieldBox =
	'in-data-[slot=checkbox-field]:col-start-1 in-data-[slot=checkbox-field]:row-span-2 in-data-[slot=checkbox-field]:mt-0.5';
export const checkboxLabel = 'col-start-2 row-start-1 text-sm leading-5 font-medium text-foreground';
export const checkboxDescription = 'col-start-2 row-start-2 text-[13px] leading-5 text-muted-foreground';

/** The skeleton's bone: the box's silhouette. */
export const checkboxSkeletonBone = 'size-4 rounded-[5px]';
