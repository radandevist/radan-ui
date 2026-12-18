// Classes valid on both platforms: no hover:, focus-visible: or color-mix() here (platform states live in each file).
export const stepperRoot = 'inline-flex items-center gap-1';

/** The value between the buttons: as tall as them (40 px), centred, tabular so the width does not jump. */
export const stepperValue =
	'h-10 w-14 min-w-0 rounded-control bg-background shadow-raised-control text-center text-base tabular-nums text-foreground md:text-sm';
/** Native: the value as a box (width, hairline, focus ring; Android keeps the TextInput's boxShadow constant, issue
 * #150) around the TextInput (height, fill, text). Together they are `stepperValue`. */
export const stepperNativeValueBox = 'w-14 min-w-0 rounded-control shadow-raised-control';
export const stepperNativeValue =
	'h-10 w-full min-w-0 rounded-control bg-background text-center text-base tabular-nums text-foreground md:text-sm';

/** The skeleton bones: the two 40 px squares and the value. */
export const stepperSkeletonButton = 'size-10 rounded-control';
export const stepperSkeletonValue = 'h-10 w-14 rounded-control';
/** The in-frame field's bone: as tall and wide as the frame. */
export const stepperSkeletonFrame = 'h-9 w-full rounded-input max-md:h-11';

/** The in-frame field (`Stepper.Frame`): the Input's frame around value · − · + · unit; platform states in the web file. */
export const stepperFrame =
	'flex h-9 w-full min-w-0 items-center gap-0.5 rounded-input border border-input bg-field pr-1.5 pl-3 shadow-raised-control max-md:h-11 max-md:gap-1';

/** The value inside the frame: it carries no frame of its own. */
export const stepperFrameValue =
	'h-full min-w-0 flex-1 bg-transparent text-base tabular-nums text-foreground md:text-sm';

/** The unit after the buttons. */
export const stepperUnitText = 'ml-1 shrink-0 pr-1.5 text-xs text-muted-foreground';

// Native (react-native-css): no `focus-within:` / `has-[…]:` (the frame's focus and invalid rings), no `::after` (the
// 44 px touch target), no svg, no `tabular-nums`. So `stepper.native.tsx` chooses the frame's ring from the value's
// focus and `invalid` itself, widens the − / + touch area with `hitSlop`, draws the − / + glyph with Views and sets
// `fontVariant` through `style`. `max-md:` applies on native as on a phone's web page (react-native-css reads the window).

/** Native: the − / + glyph's strokes, 1.5 px over 9.5 px (the 16 px Tabler glyph's), in the outline button's colour. */
export const stepperNativeGlyphBar = 'absolute h-[1.5px] w-[9.5px] rounded-full bg-foreground';
export const stepperNativeGlyphPost = 'absolute h-[9.5px] w-[1.5px] rounded-full bg-foreground';
/** Native: the frame (and its bone) at the phone's 44 px on every width: the web's `md:` desktop 36 px is under a touch target. */
export const stepperNativeFrameHeight = 'md:h-11 md:gap-1';
/** Native: the in-frame − / + (the web's 24 px, 28 px below md; native is the phone size). `ring-0`: the frame's focus
 * ring would pass to their own shadow (issue #155, docs/rules/mobile-native.md). */
export const stepperNativeFrameButton = 'size-7 rounded-[6px] ring-0';
/** Native: the focus ring (the web's `focus-visible:` on the value, `focus-within:` on the frame). */
export const stepperNativeFocus = 'border-ring bg-background ring-3 ring-ring/30';
/** Native: the invalid ring (the web's `aria-invalid`, read by `has-[…]` on the frame). */
export const stepperNativeInvalid = 'border border-field-invalid ring-3 ring-field-invalid-ring';
export const stepperNativeInvalidFocus = 'border-destructive ring-destructive';
