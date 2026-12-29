import type { ComponentPropsWithoutRef, ReactNode } from 'react';

/** A small pill that is one button: to take a choice back (`Chip.Remove`), or to switch a view (`pressed`). */
export type ChipProps = {
	/** Called on a press. On the web it is wired to `onClick`. */
	onPress?: () => void;
	/** For a chip that switches something on and off (« +98 »): whether it is on. Leave it out for a chip that only acts. */
	pressed?: boolean;
	/** What a screen reader says. Needed when the text alone does not say what the press does (« Remove Mia Dupont »). */
	accessibilityLabel?: string;
	/** Extra classes, for the layout. */
	className?: string;
	/** The text, or `Chip.Label` then `Chip.Remove`. */
	children?: ReactNode;
};

/** What only the web chip takes, on top of every prop of a `<button>`. @platform web */
export type ChipWebOnlyProps = Omit<ComponentPropsWithoutRef<'button'>, keyof ChipProps | 'type'>;

/** The text of a chip: one line, cut with an ellipsis when the chip is narrower than it. */
export type ChipLabelProps = {
	/** Extra classes. */
	className?: string;
	/** The text. */
	children: ReactNode;
};

/** The cross at the end of a chip. It is hidden from screen readers: the chip's own name says what the press does. */
export type ChipRemoveProps = {
	/** Extra classes. */
	className?: string;
	/** Another glyph; a cross by default. */
	children?: ReactNode;
};
