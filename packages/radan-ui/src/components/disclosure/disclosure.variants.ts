import type { DisclosureMetaTone } from './disclosure.contract';

// Classes valid on both platforms: no hover:, focus-visible: or color-mix() here.
// The row takes the ResponsiveMenu sheet option's values, as DataRow and Callout: 15 px text on a 20 px line, 20 px muted
// icon 14 px from the text, 13 px meta. 12 px / 14 px padding: a 44 px row, the touch target.

/** The group: rows stacked with the library's hairline between them (DataRow.List `divided`). */
export const disclosureGroup = 'flex flex-col divide-y divide-border';
/** The row (Trigger, Heading, and the skeleton's frame): icon, label, meta, chevron. */
export const disclosureRow =
	'flex w-full min-w-0 items-center gap-3.5 rounded-card px-3.5 py-3 text-left text-[15px] leading-5 font-semibold text-foreground';
/**
 * Native: the row's box without the type. On native a View's `leading-5` reaches every Text below as `--tw-leading`
 * (multiplied by the font size): a container carries no type, each library Text states its own size and line.
 */
export const disclosureNativeRow = 'flex w-full min-w-0 items-center gap-3.5 rounded-card px-3.5 py-3';
/** The leading icon: 20 px, muted. */
export const disclosureIcon = 'flex size-5 shrink-0 text-muted-foreground';
/** The label: one line, cut with an ellipsis when the row is short. */
export const disclosureLabel = 'min-w-0 truncate';
/**
 * The meta grows into the room after the label, its text against the right end; when the chevron follows it, 4 px from
 * it (the row's 14 px gap minus 10 px). With no chevron after it (a Heading) it keeps no margin; hidden (`max-md:hidden`),
 * it moves nothing.
 */
export const disclosureMeta =
	'flex min-w-0 grow items-center justify-end gap-1 text-[13px] font-medium [&:has(+[data-chevron])]:-mr-2.5';
export const disclosureMetaText = 'min-w-0 truncate';
export const disclosureMetaIcon = 'flex size-4 shrink-0';
/** Tone → the meta's colour (text and icon). */
export const disclosureMetaTone = {
	muted: 'text-muted-foreground',
	warning: 'text-status-warning',
} satisfies Record<DisclosureMetaTone, string>;
/**
 * Tone → how the meta gives way on a short row. A muted note (a count, a summary) is cut first: basis 0, clipped, its text
 * ellipsed. A warning is never cut or hidden: it keeps its whole width and the label is ellipsed instead.
 */
export const disclosureMetaFit = {
	muted: 'basis-0 overflow-hidden',
	warning: 'basis-auto shrink-0',
} satisfies Record<DisclosureMetaTone, string>;
/** The chevron: 16 px, muted, at the end of the row (pushed there when no meta fills the room). */
export const disclosureChevron = 'ml-auto size-4 shrink-0 text-muted-foreground';
/** The content's padding: the row's 14 px sides, 14 px below. */
export const disclosureContent = 'px-3.5 pb-3.5';

// Native (react-native-css): no child selectors (`divide-y`, `:has()`, `[&_svg]`), no `truncate`, no text inheritance
// from a View. So `disclosure.native.tsx` draws `disclosureNativeDivider` between the group's rows, puts the type classes
// below on each Text, cuts with `numberOfLines={1}`, gives the glyphs their size and colour itself, and adds
// `disclosureNativeMetaBeforeChevron` to a meta inside a Trigger (the web's `:has(+[data-chevron])`).

/** Native: the hairline between two rows of a group (the web's `divide-y divide-border`). */
export const disclosureNativeDivider = 'h-px bg-border';
/** Native: the row's text on the label's Text: 15 px semibold on a 20 px line (in px: `leading-5` is multiplied by the font size). */
export const disclosureNativeLabelType = 'text-[15px] leading-[20px] font-semibold text-foreground';
/** Native: the meta's 13 px text on the row's 20 px line. */
export const disclosureNativeMetaType = 'text-[13px] leading-[20px] font-medium';
/** Native: the meta 4 px from the chevron that follows it (the row's 14 px gap minus 10 px). */
export const disclosureNativeMetaBeforeChevron = '-mr-2.5';
/** Native: the chevron's glyph, drawn (no svg): two 1.5 px strokes of a 6 px square, turned by the native file (−45° → 45°). */
export const disclosureNativeChevronGlyph = 'size-[6px] border-r-[1.5px] border-b-[1.5px] border-muted-foreground';
