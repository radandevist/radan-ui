// Every class is a static literal (Tailwind reads the source); never build one with `${}`.

/** Underline bar: the page's main content. */
export const underlineList =
	'flex items-end gap-1 overflow-x-auto whitespace-nowrap border-b border-border [scrollbar-width:none] [&::-webkit-scrollbar]:hidden';

/** Underline tab geometry (44 px on a phone, 36 px from md): the skeleton draws the same box. */
export const underlineBox = '-mb-px flex h-11 items-center gap-2 border-b-2 border-transparent px-3 text-sm md:h-9';

export const underlineTab =
	underlineBox +
	' cursor-pointer whitespace-nowrap text-muted-foreground data-active:border-foreground data-active:font-medium data-active:text-foreground [&_svg]:size-4 [&_svg]:shrink-0';

/** Segmented bar: a 12 px secondary track inside a closed surface. */
export const segmentedList =
	'flex h-auto w-full justify-start gap-0.5 overflow-x-auto rounded-card-body bg-secondary p-[3px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden';

/** Segmented tab geometry (40 px on a phone, 30 px from md). */
export const segmentedBox =
	'flex h-10 flex-[1_0_auto] items-center justify-center gap-1.5 rounded-[9px] px-3 text-[13px] md:h-[30px]';

export const segmentedTab =
	segmentedBox +
	' relative cursor-pointer whitespace-nowrap border border-transparent font-medium text-muted-foreground transition-all disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-active:bg-background data-active:text-foreground data-active:shadow-[var(--radan-ui-effect-raised-control)] dark:data-active:border-transparent dark:data-active:bg-background [&_svg]:pointer-events-none [&_svg]:size-[15px] [&_svg]:shrink-0';

/** The count: a 20 px pill after an underline label, plain muted text after a segmented one. */
export const underlineCount =
	'flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-secondary px-1.5 text-[11.5px] font-medium tabular-nums text-muted-foreground';
export const segmentedCount = 'text-xs tabular-nums text-muted-foreground';

export const tabsRoot = 'flex flex-col gap-2';
export const tabsPanel = 'flex-1 outline-none';

// Native (react-native-css): no `data-active:` / `aria-disabled:` states, no `[&_svg]`, no `overflow-x-auto` or
// scrollbar utilities, no text inheritance from a View. So `tabs.native.tsx` lays the bar in a horizontal ScrollView (the
// list classes on its content, plus `flex-row`), chooses the active classes below itself, and puts the type and colour on
// each Text and the size and colour on each glyph.

/** Native: a phone's heights at every width (the web's `md:` desktop heights would drop a touch target under 44 / 40 px). */
export const underlineNativeHeight = 'md:h-11';
export const segmentedNativeHeight = 'md:h-10';
/** Native: the active underline tab's line (the web's `data-active:border-foreground`). */
export const underlineNativeActive = 'border-foreground';
/** Native: the underline tab's label Text, idle and active (14 px on its 20 px line, `text-sm`). */
export const underlineNativeLabel = 'text-sm text-muted-foreground';
export const underlineNativeLabelActive = 'font-medium text-foreground';
/** Native: the underline tab's glyph (the web's `[&_svg]:size-4`). */
export const underlineNativeIcon = 'size-4 shrink-0';
/** Native: the active segmented tab, raised on the track (the web's `data-active:bg-background data-active:shadow-…`). */
export const segmentedNativeActive = 'bg-background shadow-raised-control';
/** Native: the segmented tab's label Text: 13 px medium on a 20 px line (in px: no `leading-5` on native). */
export const segmentedNativeLabel = 'text-[13px] leading-[20px] font-medium text-muted-foreground';
export const segmentedNativeLabelActive = 'text-foreground';
/** Native: the segmented tab's glyph (the web's `[&_svg]:size-[15px]`). */
export const segmentedNativeIcon = 'size-[15px] shrink-0';
/** Native: the underline count's figure on the pill (the pill keeps `underlineCount`). */
export const underlineNativeCountText = 'text-[11.5px] leading-[16px] font-medium text-muted-foreground';
