import type { DisclosureMetaTone } from './disclosure.contract';

// Classes valid on both platforms: no hover:, focus-visible: or color-mix() here.
// The row takes the ResponsiveMenu sheet option's values, as DataRow and Callout: 15 px text on a 20 px line, 20 px muted
// icon 14 px from the text, 13 px meta. 12 px / 14 px padding: a 44 px row, the touch target.

/** The group: rows stacked with the library's hairline between them (DataRow.List `divided`). */
export const disclosureGroup = 'flex flex-col divide-y divide-border';
/** The row (Trigger, Heading, and the skeleton's frame): icon, label, meta, chevron. */
export const disclosureRow =
	'flex w-full min-w-0 items-center gap-3.5 rounded-card px-3.5 py-3 text-left text-[15px] leading-5 font-semibold text-foreground';
/** The leading icon: 20 px, muted. */
export const disclosureIcon = 'flex size-5 shrink-0 text-muted-foreground';
/** The label: one line, cut only when it alone is wider than the row (the meta gives way first). */
export const disclosureLabel = 'min-w-0 truncate';
/**
 * The meta takes the room left by the label (basis 0, so it is cut first), its text against the chevron, 4 px from it
 * (the row's 14 px gap minus 10 px).
 */
export const disclosureMeta =
	'-mr-2.5 flex min-w-0 flex-1 basis-0 items-center justify-end gap-1 text-[13px] font-medium';
export const disclosureMetaText = 'min-w-0 truncate';
export const disclosureMetaIcon = 'flex size-4 shrink-0';
/** Tone → the meta's colour (text and icon). */
export const disclosureMetaTone = {
	muted: 'text-muted-foreground',
	warning: 'text-status-warning',
} satisfies Record<DisclosureMetaTone, string>;
/** The chevron: 16 px, muted, at the end of the row (pushed there when no meta fills the room). */
export const disclosureChevron = 'ml-auto size-4 shrink-0 text-muted-foreground';
/** The content's padding: the row's 14 px sides, 14 px below. */
export const disclosureContent = 'px-3.5 pb-3.5';
