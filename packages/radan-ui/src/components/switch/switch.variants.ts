// Classes valid on both platforms: no hover:, focus-visible: or color-mix() here (platform states live in the web file).

/**
 * The track: a pill with a 2 px edge. `default` is 44 × 20 px, `sm` 28 × 16. The invisible `after:` band (touch screens
 * only) brings the target to a real 44 x 44 px without moving the layout: `touch` is its inset (the `after:` box starts inside the 2 px border, so 2 px more on each side than the track's outer size).
 */
export const switchSize = {
	default: {
		track: 'h-5 w-11',
		thumb: 'h-4 w-6',
		touch: 'pointer-coarse:after:-inset-x-0.5 pointer-coarse:after:-inset-y-3.5',
	},
	sm: {
		track: 'h-4 w-7',
		thumb: 'h-3 w-4',
		touch: 'pointer-coarse:after:-inset-x-2.5 pointer-coarse:after:-inset-y-4',
	},
} as const;

/** Inside a `<label>` the label is the target, so the band is hidden. */
export const switchTouchInLabel = 'in-[label]:after:hidden';

export const switchTrack =
	'inline-flex shrink-0 items-center rounded-full border-2 border-transparent bg-input/90 data-checked:border-primary data-checked:bg-primary';

/** The thumb: the page colour (dark: ink over the primary, paper over the grey), 8 px short of the track's far end when on. */
export const switchThumb =
	'pointer-events-none block rounded-full bg-background shadow-sm dark:bg-foreground dark:data-checked:bg-primary-foreground data-checked:translate-x-[calc(100%-8px)] forced-colors:bg-[ButtonText] forced-colors:data-checked:bg-[HighlightText]';

/** The row: label and description in the first column, the switch in the second (both lines tall, centred). */
export const switchField = 'grid grid-cols-[1fr_auto] items-center gap-x-3';
export const switchFieldBox =
	'in-data-[slot=switch-field]:col-start-2 in-data-[slot=switch-field]:row-span-2 in-data-[slot=switch-field]:row-start-1';
export const switchLabel = 'col-start-1 row-start-1 text-sm leading-5 font-medium text-foreground';
export const switchDescription = 'col-start-1 row-start-2 text-[13px] leading-5 text-muted-foreground';

/** The skeleton's bone: the track's silhouette. */
export const switchSkeletonBone = 'rounded-full';
