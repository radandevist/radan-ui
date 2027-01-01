import type { ComponentPropsWithoutRef, ReactNode } from 'react';

/** The sizes in use: 20, 28, 32, 40 and 56 px. */
export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/**
 * Who or what a row is about: the picture when there is one, else the initials of `name` on a colour that is always the
 * same for the same name. A `person` is round, an `organisation` a square. Children replace the initials with an icon
 * (`Avatar.Icon`) on a neutral grey, or on the colour of its own `className`, for something that has no name (the system).
 *
 * It is decoration by default (hidden from screen readers): the name is usually written beside it. Alone, give it an
 * `accessibilityLabel`.
 */
export type AvatarProps = {
	/** The name, for the initials and the colour. Empty gives « ? ». */
	name?: string;
	/** The picture. While it loads, or if it fails, the initials show in the same box, so nothing moves. */
	src?: string | null;
	/** 20, 28, 32, 40 or 56 px. @default 'md' */
	size?: AvatarSize;
	/** `person` is round, `organisation` is a square with soft corners. @default 'person' */
	kind?: 'person' | 'organisation';
	/** What a screen reader says when the name is not written beside the avatar. Without it the avatar is hidden from screen readers. */
	accessibilityLabel?: string;
	/** Extra classes, for the layout. */
	className?: string;
	/** An `Avatar.Icon`, in place of the initials. Nothing, `null` or `false` keeps the initials. */
	children?: ReactNode;
};

/** What only the web avatar takes, on top of every prop of a `<span>`. @platform web */
export type AvatarWebOnlyProps = Omit<ComponentPropsWithoutRef<'span'>, keyof AvatarProps>;

/** A glyph in place of the initials: it fills the box on a neutral grey, its glyph half the size. Give it a `className` with another `bg-` and `text-` colour to tint the tile. */
export type AvatarIconProps = {
	/** Extra classes, for the colour of the tile. */
	className?: string;
	/** The glyph: an `<svg>`. */
	children: ReactNode;
};

/** The grey placeholder of an avatar while it loads. */
export type AvatarSkeletonProps = {
	/** The size of the box. @default 'md' */
	size?: AvatarSize;
	/** Round for a person, square for an organisation. @default 'person' */
	kind?: 'person' | 'organisation';
	/** Extra classes. */
	className?: string;
};
