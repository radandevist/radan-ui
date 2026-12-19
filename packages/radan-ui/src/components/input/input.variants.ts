// Classes valid on both platforms: no hover:, focus-visible: or color-mix() here (platform states live in each file).
/** ShopKartOS's field: 44 px on a phone, 40 px from md, 1 px `input` line plus the hairline ring, the `field` fill, 16 px text below md (iOS does not zoom a 16 px field), 14 px from md. */
export const inputField =
	'h-11 w-full min-w-0 rounded-input border border-input bg-field px-3 py-1 text-base text-foreground shadow-raised-control md:h-10 md:text-sm';

/** The skeleton bone: the field's silhouette. */
export const inputSkeletonBone = 'h-11 w-full rounded-input md:h-10';

/** Native: the text in its box, through `style` (react-native-css has no class for either): no font padding, centred. */
export const inputNativeText = { includeFontPadding: false, textAlignVertical: 'center' } as const;

/** Native: the field is a box (a View: width, hairline, state rings; Android has to keep the TextInput's boxShadow
 * constant, issue #150) around the TextInput (height, border, fill, padding, text). Together they are `inputField`. */
export const inputNativeBox = 'w-full min-w-0 rounded-input shadow-raised-control';
export const inputNativeField =
	'h-11 w-full min-w-0 rounded-input border border-input bg-field px-3 py-1 text-base text-foreground md:text-sm';
/** Native: the box's rings: focus, invalid, invalid with focus (the web's focus-visible / aria-invalid rings). */
export const inputNativeFocusRing = 'ring-3 ring-ring/30';
export const inputNativeInvalidRing = 'ring-3 ring-field-invalid-ring';
export const inputNativeInvalidFocusRing = 'ring-destructive';
