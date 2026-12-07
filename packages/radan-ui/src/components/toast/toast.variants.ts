import { cva } from 'class-variance-authority';

import { cn } from '../../lib/cn';

// Classes valid on both platforms: no hover:, focus-visible: or color-mix() here (platform states live in each file).
/** The icon tile: the colour of each type lives on the icon alone, the card, its border and its text stay neutral. */
export const toastIconVariants = cva('flex size-10 shrink-0 items-center justify-center rounded-xl', {
	variants: {
		type: {
			default: 'text-muted-foreground',
			success: 'text-status-success',
			error: 'text-destructive',
			warning: 'text-status-warning',
			// The domain status tones are not in the Tailwind bridge: read the variable (DESIGN §6).
			info: 'text-[color:var(--radan-ui-status-open-foreground)]',
			loading: 'text-muted-foreground',
		},
	},
	defaultVariants: { type: 'default' },
});

/**
 * The card surface, shared by the real toast and its skeleton: the neutral popover surface, the popover shadow, never
 * the type's colour. `!` because sonner's own stylesheet is one level more specific than a utility.
 */
export const toastCard = 'flex items-center gap-3! rounded-toast! bg-popover-surface! px-4! py-3.5! shadow-popover!';

/** The same surface without sonner's `!`: the standalone `Toast` and its skeleton (a 1 px transparent border, like sonner's). */
export const toastSurface =
	'relative flex w-full max-w-[400px] items-center gap-3 rounded-toast border border-transparent bg-popover-surface px-4 py-3.5 text-[13px] text-foreground shadow-popover';

// Type scale of each part, shared with the skeleton so a bone sits in a box of the real line height (`h-lh`).
export const toastLabelText = 'text-[11px] leading-[1.3]';
export const toastTitleText = 'text-[15px] leading-[1.35]';
export const toastDescriptionText = 'leading-[1.4]';

export const toastLabel = cn(
	'mb-0.5 block pe-[72px] font-semibold tracking-[0.08em] text-muted-foreground uppercase',
	toastLabelText,
);
export const toastTitle = cn('font-semibold', toastTitleText);
export const toastDescription = cn('mt-0.5 text-muted-foreground', toastDescriptionText);
export const toastTime = 'absolute top-3.5 end-4 text-xs leading-[1.3] text-muted-foreground';
// A plain toast has no icon tile: a spacer keeps its text aligned with the typed cards. 76 px tall when an action sits under the time.
export const toastContent =
	'flex min-w-0 flex-1 flex-col gap-0.5 [[data-toast]:not(:has([data-toast-icon]))_&]:ps-[52px]';
export const toastRoot = cn(toastSurface, 'has-[[data-toast-action]]:min-h-[76px]');
export const toastAction =
	'flex h-8 shrink-0 cursor-pointer items-center self-end rounded-md bg-secondary px-3 font-[inherit] text-[13px] font-medium text-foreground max-md:h-11';
