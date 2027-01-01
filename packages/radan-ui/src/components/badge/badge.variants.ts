// Classes valid on both platforms: no hover:, focus-visible: or color-mix() here (platform states live in the web file).

/**
 * The pill: 20 px high, a hairline, 12 / 16 px medium text, fully rounded. It never shrinks in a row (`shrink-0`) but is
 * held to its parent's width (`max-w-full`), so a long text is cut inside it.
 */
export const badge =
	'inline-flex h-5 max-w-full shrink-0 items-center gap-1 rounded-full border px-2 text-xs leading-4 font-medium whitespace-nowrap';

/**
 * The six tones. Each reads three status tokens of the theme (background, text, hairline); the text is >= 4.5:1 on its
 * background in light and dark (tests/contrast.test.ts). `neutral` is the page's own surface with a secondary text.
 */
export const badgeTone = {
	neutral: 'border-border bg-background text-foreground-secondary',
	// The first app's full-access pill: the primary hairline on a soft primary fill (`primary-soft`), brown text in light, amber in dark.
	primary: 'border-primary bg-[var(--radan-ui-primary-soft)] text-[var(--radan-ui-primary-soft-foreground)]',
	success:
		'border-[var(--radan-ui-status-resolved-border)] bg-[var(--radan-ui-status-resolved-background)] text-[var(--radan-ui-status-resolved-foreground)]',
	warning:
		'border-[var(--radan-ui-status-pending-border)] bg-[var(--radan-ui-status-pending-background)] text-[var(--radan-ui-status-pending-foreground)]',
	danger:
		'border-[var(--radan-ui-status-breached-border)] bg-[var(--radan-ui-status-breached-background)] text-[var(--radan-ui-status-breached-foreground)]',
	info: 'border-[var(--radan-ui-status-open-border)] bg-[var(--radan-ui-status-open-background)] text-[var(--radan-ui-status-open-foreground)]',
} as const;

/**
 * The cut text. A glyph inside it (a bare `<svg>`, the app's own icon, a fragment holding a `Badge.Icon`) stays on the text line,
 * 12 px and 4 px before what follows, like a `Badge.Icon` outside the label.
 */
export const badgeLabel =
	'min-w-0 truncate [&_svg]:inline-block [&_svg]:size-3 [&_svg]:align-middle [&>svg]:me-1 [&>[data-slot=badge-icon]]:me-1';
export const badgeIcon = 'inline-flex shrink-0 align-middle [&>svg]:size-3';
export const badgeDot = 'size-1.5 shrink-0 rounded-full bg-current';

/** The skeleton's bone: the badge's silhouette. */
export const badgeSkeletonBone = 'h-5 rounded-full';
