import { cva } from 'class-variance-authority';

import type { DataRowListVariant } from './data-row.contract';

// Classes valid on both platforms: no hover:, focus-visible: or color-mix() here.
// The row takes the ResponsiveMenu sheet option's values (15 px text, 20 px muted icon, 14 px icon gap, 13 px meta).
// Native (react-native-css): no child selectors (`*:`, `divide-y`), no `truncate` / `whitespace-nowrap` and no text
// inheritance from a View. So `data-row.native.tsx` adds `flex-row` to the rows, puts `dataRowType` on each Text, cuts
// with `numberOfLines={1}`, and the list gives each row `dataRowNativeItem` and draws `dataRowNativeDivider` between them.

/** The row text: 15 px on a 20 px line (the list's on web, each Text's on native). */
export const dataRowType = 'text-[15px] leading-5';
/** Native: react-native-css multiplies the spacing-based `leading-5` by the font size (15 px text: 300), so the 20 px line is stated in px. */
export const dataRowNativeLeading = 'leading-[20px]';
/**
 * Native: the hint's 16 px line (the web's `text-xs`). The list's `leading-5` sets `--tw-leading`, which every Text below
 * inherits and react-native-css multiplies by the font size: `text-xs` alone gave the hint a 240 px line.
 */
export const dataRowNativeHintLeading = 'leading-[16px]';
/** Native: the label's text gives way to its mark (a Text does not shrink by default on native): cut, mark kept beside it. */
export const dataRowNativeTextShrink = 'shrink';

/** The list: 15 px text on a 20 px line; rows 8 px apart vertically (`plain`), or 12 px with the library's hairline between them (`divided`). */
export const dataRowList = cva(`flex flex-col ${dataRowType}`, {
	variants: {
		variant: { divided: 'divide-y divide-border *:py-3', plain: '*:py-2' },
	},
	defaultVariants: { variant: 'divided' },
});

/** Native: each row's own padding (the web list's `*:py-*`), and the hairline drawn between divided rows (`divide-y divide-border`). */
export const dataRowNativeItem = { divided: 'py-3', plain: 'py-2' } satisfies Record<DataRowListVariant, string>;
export const dataRowNativeDivider = 'h-px bg-border';
/**
 * Native: the list's box without the type (`dataRowList` carries `text-[15px] leading-5` for the web's inheritance). On
 * native that `leading-5` reached every Text below as `--tw-leading`, multiplied by the font size: each Text states its own.
 */
export const dataRowNativeList = 'flex flex-col';

/** The row: label on the left taking the room, then the secondary value and the value, 8 px apart. */
export const dataRow = 'flex min-w-0 items-center gap-2';
/** The label's text colour: secondary foreground. */
export const dataRowLabelColor = 'text-foreground-secondary';
/** The label (`dt`): icon, then the text column, 14 px apart; secondary foreground. */
export const dataRowLabel = `flex min-w-0 flex-1 items-center gap-3.5 ${dataRowLabelColor}`;
/** The text column: the text line, then the hints. */
export const dataRowBody = 'flex min-w-0 flex-1 flex-col';
/** The text line: the text (cut) then the marks, 8 px apart. */
export const dataRowLine = 'flex min-w-0 items-center gap-2';
export const dataRowText = 'min-w-0 truncate';
/** A mark after the text (a legend dot): never shrinks, never cut. */
export const dataRowMark = 'flex shrink-0';
/** A small line under the text: 12 px muted, one line. */
export const dataRowHint = 'truncate text-xs text-muted-foreground';
/** The leading icon: 20 px, muted (the ResponsiveMenu sheet option's icon). */
export const dataRowIcon = 'flex size-5 shrink-0 text-muted-foreground';
/** The secondary value ("16,8 ¥"): 13 px muted, medium, tabular. */
export const dataRowSecondary = 'shrink-0 text-[13px] font-medium whitespace-nowrap text-muted-foreground tabular-nums';
/** The value: semibold (the library's top weight), tabular, never wrapped. */
export const dataRowValue = 'shrink-0 font-semibold whitespace-nowrap text-foreground tabular-nums';
