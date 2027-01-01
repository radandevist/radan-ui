// Classes valid on both platforms: no hover:, focus-visible: or color-mix() here (platform states live in the web file).

/** The box: clips the picture to the round or square outline, and holds the picture and the initials in the same place. */
export const avatar = 'relative inline-flex shrink-0 items-center justify-center overflow-hidden select-none';

/** A person is round; an organisation is a square with a corner of a quarter of its side (14 px at 56 px, as a control). */
export const avatarKind = { person: 'rounded-full', organisation: 'rounded-[25%]' } as const;

/** The sizes in use: 20, 28, 32, 40 and 56 px, with the initials at the size they have always had. */
export const avatarSize = {
	xs: 'size-5 text-[8px]',
	sm: 'size-7 text-[11px]',
	md: 'size-8 text-[11px]',
	lg: 'size-10 text-xs',
	xl: 'size-14 text-lg',
} as const;

/** The eight colours, in the order of `paletteIndex`; the white initials are >= 4.5:1 on each (tests/contrast.test.ts). */
export const avatarTint = [
	'bg-[var(--radan-ui-avatar-1)]',
	'bg-[var(--radan-ui-avatar-2)]',
	'bg-[var(--radan-ui-avatar-3)]',
	'bg-[var(--radan-ui-avatar-4)]',
	'bg-[var(--radan-ui-avatar-5)]',
	'bg-[var(--radan-ui-avatar-6)]',
	'bg-[var(--radan-ui-avatar-7)]',
	'bg-[var(--radan-ui-avatar-8)]',
] as const;

/** The initials: semibold, white in both themes. */
export const avatarInitials = 'font-semibold tracking-[0.01em] text-[color:var(--radan-ui-avatar-foreground)]';
/** The text itself, trimmed to the cap height so it sits in the middle. `text-box` has no effect on a flex container: it goes on the inner span. */
export const avatarInitialsText = 'leading-none [text-box:trim-both_cap_alphabetic]';

export const avatarImage = 'size-full object-cover';
/** The icon fills the box on the muted grey, its glyph half the size; a `className` with another `bg-` and `text-` recolours the tile. */
export const avatarIcon =
	'grid size-full place-items-center bg-muted-foreground text-[color:var(--radan-ui-avatar-foreground)] [&>svg]:size-1/2';

/** The skeleton's bone: the avatar's silhouette, same box. */
export const avatarSkeletonBone = 'shrink-0';
