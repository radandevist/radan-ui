// Classes valid on both platforms: no hover:, focus-visible: or color-mix() here (platform states live in each file).
export const stepperRoot = 'inline-flex items-center gap-1';

/** The value between the buttons: as tall as them (40 px), centred, tabular so the width does not jump. */
export const stepperValue =
	'h-10 w-14 min-w-0 rounded-control bg-background shadow-raised-control text-center text-base tabular-nums text-foreground md:text-sm';

/** The skeleton bones: the two 40 px squares and the value. */
export const stepperSkeletonButton = 'size-10 rounded-control';
export const stepperSkeletonValue = 'h-10 w-14 rounded-control';

/** The in-frame field (`Stepper.Frame`): the Input's frame around value · − · + · unit; platform states in the web file. */
export const stepperFrame =
	'flex h-9 w-full min-w-0 items-center gap-0.5 rounded-input border border-input bg-field pr-1.5 pl-3 shadow-raised-control max-md:h-11 max-md:gap-1';

/** The value inside the frame: it carries no frame of its own. */
export const stepperFrameValue =
	'h-full min-w-0 flex-1 bg-transparent text-base tabular-nums text-foreground md:text-sm';

/** The unit after the buttons. */
export const stepperUnitText = 'ml-1 shrink-0 pr-1.5 text-xs text-muted-foreground';
