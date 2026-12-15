import type { CalloutTone } from './callout.contract';

// Classes valid on both platforms: no hover:, focus-visible: or color-mix() here.

/** The line: icon then text, 10 px apart, top-aligned (the text may wrap); 14 px secondary foreground, whatever the tone. */
export const callout = 'flex items-start gap-2.5 text-sm text-foreground-secondary';
/** The icon: the library's 16 px glyph, centred on the first 20 px line (2 px down). */
export const calloutIcon = 'mt-0.5 flex size-4 shrink-0';
/** The text: wraps, balanced. */
export const calloutText = 'min-w-0 flex-1 text-pretty';

/** Tone → the icon's colour. Status triplets are not in the Tailwind bridge: read by var. */
export const calloutTone = {
	warning: 'text-status-warning',
	info: 'text-[var(--radan-ui-status-open-foreground)]',
} satisfies Record<CalloutTone, string>;
