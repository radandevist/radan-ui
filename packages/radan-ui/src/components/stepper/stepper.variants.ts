// Classes valid on both platforms: no hover:, focus-visible: or color-mix() here (platform states live in each file).
export const stepperRoot = 'inline-flex items-center gap-1';

/** The value between the buttons: as tall as them (40 px), centred, tabular so the width does not jump. */
export const stepperValue =
	'h-10 w-14 min-w-0 rounded-control bg-background shadow-raised-control text-center text-base tabular-nums text-foreground md:text-sm';

/** The skeleton bones: the two 40 px squares and the value. */
export const stepperSkeletonButton = 'size-10 rounded-control';
export const stepperSkeletonValue = 'h-10 w-14 rounded-control';
