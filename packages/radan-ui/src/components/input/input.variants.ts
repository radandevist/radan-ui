// Classes valid on both platforms: no hover:, focus-visible: or color-mix() here (platform states live in each file).
/** ShopKartOS's field: 1 px `input` line plus the hairline ring, the `field` fill, 16 px text below md (iOS does not zoom a 16 px field), 14 px from md. */
export const inputField =
	'h-9 w-full min-w-0 rounded-input border border-input bg-field px-3 py-1 text-base text-foreground shadow-raised-control md:text-sm';

/** The skeleton bone: the field's silhouette. */
export const inputSkeletonBone = 'h-9 w-full rounded-input';

// Native (Android): React Native fills a TextInput's padding from the EditText theme (about 4 dp sides, 10+ dp top and
// bottom) on every edge not set as padding / Left / Right / Start / End / Top / Bottom / Horizontal / Vertical
// (AndroidTextInputComponentDescriptor.h). Tailwind's `px-` / `py-` are `padding-inline` / `padding-block`, which that
// check does not see: the theme padding came back and cut the 16 px text in the 36 px field. Every native TextInput of
// the library adds these physical edges, plus the text style below (no font padding, text centred in the box).
/** Native: the Input's text box, edges Android counts (the web's `px-3`; the text is centred, no vertical padding). */
export const inputNativePadding = 'pt-0 pr-3 pb-0 pl-3';
/** Native: a TextInput with no padding of its own (the Stepper's value). */
export const inputNativeNoPadding = 'pt-0 pr-0 pb-0 pl-0';
/** Native: the text in its box, through `style` (react-native-css has no class for either). */
export const inputNativeText = { includeFontPadding: false, textAlignVertical: 'center' } as const;
