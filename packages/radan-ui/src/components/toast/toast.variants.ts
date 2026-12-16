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

// Native (react-native-css): no `:has()` (the plain card's spacer and the action's 76 px come from the native file, which
// sees its children), no text inheritance from a View (each Text gets its type below), unitless `leading-[1.3]` is not a
// ratio there (line heights in px), no svg and no `currentColor` (the glyphs are drawn Views given their tone's colour).
// `bg-current/15` is the tile's tone at 15 %: one class per tone here.

/** Native: the tile's tint per type (the web's `bg-current/15`). */
export const toastNativeTile = {
	default: 'bg-muted-foreground/15',
	success: 'bg-status-success/15',
	error: 'bg-destructive/15',
	warning: 'bg-status-warning/15',
	info: 'bg-[color:var(--radan-ui-status-open-foreground)]/15',
	loading: 'bg-muted-foreground/15',
} as const;
/** Native: the drawn glyph's strokes per type (the web's `text-*` read as `currentColor`). */
export const toastNativeInk = {
	default: 'border-muted-foreground',
	success: 'border-status-success',
	error: 'border-destructive',
	warning: 'border-status-warning',
	info: 'border-[color:var(--radan-ui-status-open-foreground)]',
	loading: 'border-muted-foreground',
} as const;
/** Native: the glyph's mark (« i », « ! ») per type. */
export const toastNativeMark = {
	default: 'text-muted-foreground',
	success: 'text-status-success',
	error: 'text-destructive',
	warning: 'text-status-warning',
	info: 'text-[color:var(--radan-ui-status-open-foreground)]',
	loading: 'text-muted-foreground',
} as const;
/** Native: the label's Text, 11 px uppercase on its 14.3 px line, clear of the corner time. */
export const toastNativeLabel =
	'mb-0.5 pe-[72px] text-[11px] leading-[14.3px] font-semibold tracking-[0.88px] text-muted-foreground uppercase';
/** Native: the title's Text, 15 px semibold on a 20.25 px line. */
export const toastNativeTitle = 'text-[15px] leading-[20.25px] font-semibold text-foreground';
/** Native: the description's Text, 13 px muted on an 18.2 px line. */
export const toastNativeDescription = 'mt-0.5 text-[13px] leading-[18.2px] text-muted-foreground';
/** Native: the corner time's Text, 12 px on a 15.6 px line. */
export const toastNativeTime = 'absolute top-3.5 end-4 text-xs leading-[15.6px] text-muted-foreground';
/** Native: the text column; a plain card (no icon tile) gets `toastNativeNoIcon` so its text lines up with the typed cards. */
export const toastNativeContent = 'min-w-0 flex-1 flex-col gap-0.5';
export const toastNativeNoIcon = 'ps-[52px]';
/**
 * Native: a card with an action is tall enough that the 44 px chip never meets the corner time: the time ends 30.6 px
 * down (1 border + 14 + its 15.6 px line), 4 px air, the chip, then 15 px to the bottom edge: 94 px. The web's 76 px
 * (`has-[[data-toast-action]]`) fits its desktop 32 px chip; under md its 44 px chip still meets the time.
 */
export const toastNativeWithAction = 'min-h-[94px]';
/** Native: the action chip, 44 px on a phone (the web's `max-md:h-11`), and its label. */
export const toastNativeAction =
	'h-11 shrink-0 items-center justify-center self-end rounded-md bg-secondary px-3 active:opacity-80';
export const toastNativeActionText = 'text-[13px] font-medium text-foreground';
