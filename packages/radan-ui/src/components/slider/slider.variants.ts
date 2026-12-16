// Classes valid on both platforms: no hover:, focus-visible: or color-mix() here (platform states live in each file).

/**
 * The root: a column. 16 px on each side, so the thumb (12 px past the value at the ends) and a centred mark label
 * stay inside the box.
 */
export const sliderRoot = 'w-full px-4';

/** The touch area: 44 px high (the touch-target floor), the bar centred in it. */
export const sliderTrack = 'relative h-11 w-full justify-center';

/** The bar: 6 px, the hairline `border` tone (the unfilled part). */
export const sliderBar = 'relative h-1.5 w-full rounded-full bg-border';

/** The filled part: the success tone, 3:1 on every surface in both themes (the yellow `primary` is not, on light). */
export const sliderRange = 'h-full rounded-full bg-status-success';

/** The thumb: 24 px, the inverted surface (ink on light, paper on dark) inside a soft success halo. */
export const sliderThumb = 'size-6 rounded-full bg-foreground ring-4 ring-status-success/30';

/** The scale: pulled 8 px up under the bar (into the touch area's lower part, 2 px under the thumb), ticks then labels. */
export const sliderMarks = 'relative -mt-2 h-7 w-full';

/** One mark: a 32 px column centred on its value (its `left` is set inline). */
export const sliderMark = 'absolute top-0 -ml-4 w-8 items-center';
export const sliderTickMinor = 'h-1.5 w-px bg-muted-foreground/60';
export const sliderTickMajor = 'h-2.5 w-0.5 bg-muted-foreground';
/** The label: 12 px muted, tabular figures (web: `tabular-nums`; native sets `fontVariant`). */
export const sliderMarkLabel = 'mt-0.5 text-center text-xs text-muted-foreground';

/** The skeleton's bones: the bar with the thumb at its start; under it (in the marks' box) one line for the labels. */
export const sliderSkeletonBar = 'h-1.5 w-full rounded-full';
export const sliderSkeletonThumb = 'absolute -left-3 size-6 rounded-full';
export const sliderSkeletonLabels = 'mt-3 h-3 w-full rounded-full';
