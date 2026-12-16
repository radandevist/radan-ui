import type { SplitBarTone } from './split-bar.contract';

// Classes valid on both platforms: no hover:, focus-visible: or color-mix() here.
// Native (react-native-css): a View is a column and `inline-block`, `align-middle`, `not-first:` do not apply, so
// `split-bar.native.tsx` adds `flex-row` to the bar and draws the dot with `splitBarLegendDot` only (the row's gap spaces it).

/** The bar: 8 px high, 6 px radius (`rounded-sm`), 2 px between segments; an empty bar (nothing to split) is an outlined track (the library's hairline ring): not a filled bone, so it never reads as loading. */
export const splitBar = 'flex h-2 w-full gap-0.5 overflow-hidden rounded-sm empty:shadow-raised-control';

/** A segment: its width comes from its value (flex-grow); at least 4 px, so a share under 1 % is still seen. */
export const splitBarSegment = 'h-full min-w-1 basis-0';

/** The legend dot: 8 px, 2 px radius; 8 px after whatever precedes it in a line (a row's label). */
export const splitBarLegendDot = 'size-2 shrink-0 rounded-xs';
export const splitBarLegend = `inline-block ${splitBarLegendDot} align-middle not-first:ms-2`;

/** Tone → chart token, one place for the segment and its dot. */
export const splitBarTone = {
	'chart-1': 'bg-chart-1',
	'chart-2': 'bg-chart-2',
	'chart-3': 'bg-chart-3',
	'chart-4': 'bg-chart-4',
} satisfies Record<SplitBarTone, string>;
