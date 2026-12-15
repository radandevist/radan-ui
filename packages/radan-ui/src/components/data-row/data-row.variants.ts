import { cva } from 'class-variance-authority';

// Classes valid on both platforms: no hover:, focus-visible: or color-mix() here.
// The row takes the ResponsiveMenu sheet option's values (15 px text, 20 px muted icon, 14 px icon gap, 13 px meta).

/** The list: 15 px text on a 20 px line; rows 8 px apart vertically (`plain`), or 12 px with the library's hairline between them (`divided`). */
export const dataRowList = cva('flex flex-col text-[15px] leading-5', {
	variants: {
		variant: { divided: 'divide-y divide-border *:py-3', plain: '*:py-2' },
	},
	defaultVariants: { variant: 'divided' },
});

/** The row: label on the left taking the room, then the secondary value and the value, 8 px apart. */
export const dataRow = 'flex min-w-0 items-center gap-2';
/** The label (`dt`): icon, then the text column, 14 px apart; secondary foreground. */
export const dataRowLabel = 'flex min-w-0 flex-1 items-center gap-3.5 text-foreground-secondary';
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
