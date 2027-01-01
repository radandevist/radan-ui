/** The tokens the Theme page shows. `scripts/check-output.ts` checks each one exists in the library's theme. */
export const swatches = {
	palette: ['yellow', 'yellow-ink', 'cyan', 'ink', 'paper'],
	surfaces: ['background', 'card', 'popover', 'popover-surface', 'secondary', 'muted', 'border', 'field'],
	text: ['foreground', 'foreground-secondary', 'muted-foreground'],
	brand: [
		'primary',
		'primary-foreground',
		'accent',
		'accent-foreground',
		'destructive',
		'destructive-surface',
		'primary-soft',
		'primary-soft-foreground',
	],
	charts: ['chart-1', 'chart-2', 'chart-3', 'chart-4'],
	avatars: [
		'avatar-foreground',
		'avatar-1',
		'avatar-2',
		'avatar-3',
		'avatar-4',
		'avatar-5',
		'avatar-6',
		'avatar-7',
		'avatar-8',
	],
} as const;

/** One status tone is three tokens: `status-<tone>-background`, `-foreground` and `-border`. */
export const statuses = ['open', 'pending', 'resolved', 'closed', 'breached'] as const;
export const statusParts = ['background', 'foreground', 'border'] as const;

/** `rounded-*` and `shadow-*` utilities of the theme, with the token each reads. */
export const radii = [
	{ utility: 'rounded-card', token: 'card-radius' },
	{ utility: 'rounded-control', token: 'control-radius' },
	{ utility: 'rounded-input', token: 'input-radius' },
	{ utility: 'rounded-popover', token: 'popover-radius' },
	{ utility: 'rounded-toast', token: 'toast-radius' },
] as const;
export const shadows = [
	{ utility: 'shadow-raised-control', token: 'effect-raised-control' },
	{ utility: 'shadow-primary-raised', token: 'effect-primary-raised' },
	{ utility: 'shadow-popover', token: 'effect-popover' },
] as const;
