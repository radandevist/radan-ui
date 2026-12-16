import type { CalloutTone } from './callout.contract';

// Classes valid on both platforms: no hover:, focus-visible: or color-mix() here.
// Native (react-native-css): a View passes no text style to its children and `text-pretty` does not exist, so
// `callout.native.tsx` adds `flex-row` to the line, puts `calloutType` on the Text, and gives the glyph the tone class.

// The ResponsiveMenu sheet option's values, as DataRow: 15 px text on a 20 px line, 20 px icon, 14 px gap.
/** The line: icon then text, 14 px apart, top-aligned (the text may wrap); secondary foreground, whatever the tone. */
/** The text style: 15 px on a 20 px line, secondary foreground (the line's on web, the Text's on native). */
export const calloutType = 'text-[15px] leading-5 text-foreground-secondary';
export const callout = `flex items-start gap-3.5 ${calloutType}`;
/** Native: react-native-css multiplies the spacing-based `leading-5` by the font size (15 px text: 300), so the 20 px line is stated in px. */
export const calloutNativeLeading = 'leading-[20px]';
/** The icon: 20 px, exactly the first line's height, so it sits on that line. */
export const calloutIcon = 'flex size-5 shrink-0';
/** The text: wraps, balanced. */
export const calloutText = 'min-w-0 flex-1 text-pretty';

/** Tone → the icon's colour. Status triplets are not in the Tailwind bridge: read by var. */
export const calloutTone = {
	warning: 'text-status-warning',
	info: 'text-[var(--radan-ui-status-open-foreground)]',
} satisfies Record<CalloutTone, string>;
