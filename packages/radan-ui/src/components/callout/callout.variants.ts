import type { CalloutTone } from './callout.contract';

// Classes valid on both platforms: no hover:, focus-visible: or color-mix() here.

// The ResponsiveMenu sheet option's values, as DataRow: 15 px text on a 20 px line, 20 px icon, 14 px gap.
/** The line: icon then text, 14 px apart, top-aligned (the text may wrap); secondary foreground, whatever the tone. */
export const callout = 'flex items-start gap-3.5 text-[15px] leading-5 text-foreground-secondary';
/** The icon: 20 px, exactly the first line's height, so it sits on that line. */
export const calloutIcon = 'flex size-5 shrink-0';
/** The text: wraps, balanced. */
export const calloutText = 'min-w-0 flex-1 text-pretty';

/** Tone → the icon's colour. Status triplets are not in the Tailwind bridge: read by var. */
export const calloutTone = {
	warning: 'text-status-warning',
	info: 'text-[var(--radan-ui-status-open-foreground)]',
} satisfies Record<CalloutTone, string>;
