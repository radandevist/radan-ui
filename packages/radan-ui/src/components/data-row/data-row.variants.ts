import { cva } from 'class-variance-authority';

// Classes valid on both platforms: no hover:, focus-visible: or color-mix() here.

/** The list: 14 px text; rows 8 px apart vertically (`plain`), or 12 px with the library's hairline between them (`divided`). */
export const dataRowList = cva('flex flex-col text-sm', {
	variants: {
		variant: { divided: 'divide-y divide-border *:py-3', plain: '*:py-2' },
	},
	defaultVariants: { variant: 'divided' },
});

/** The row: label on the left taking the room, then the secondary value and the value, 8 px apart. */
export const dataRow = 'flex min-w-0 items-center gap-2';
/** The label: one line, ellipsis; secondary foreground. The icon and a legend dot sit inline in it. */
export const dataRowLabel = 'min-w-0 flex-1 truncate text-foreground-secondary';
/** The leading icon: the library's 16 px glyph, muted, 8 px before the text. */
export const dataRowIcon = 'me-2 inline-flex size-4 shrink-0 align-middle text-muted-foreground';
/** The secondary value ("16,8 ¥"): muted, medium, tabular. */
export const dataRowSecondary = 'shrink-0 font-medium whitespace-nowrap text-muted-foreground tabular-nums';
/** The value: semibold (the library's top weight), tabular, never wrapped. */
export const dataRowValue = 'shrink-0 font-semibold whitespace-nowrap text-foreground tabular-nums';
