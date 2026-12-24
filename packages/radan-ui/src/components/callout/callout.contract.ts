import type { ReactNode } from 'react';

/** `warning` (`status-warning`) for a point to check, `info` (`status-open-foreground`) for a neutral note. */
export type CalloutTone = 'warning' | 'info';

/** A short note that stays on the page. */
export type CalloutProps = {
	/** Warning for a point to check, info for a neutral note. */
	tone: CalloutTone;
	/** Extra classes, for the layout and the width. */
	className?: string;
	/** `Callout.Icon`, then `Callout.Text`. */
	children: ReactNode;
};

/** The glyph of the note, in the colour of its tone. */
export type CalloutIconProps = {
	/** The tone in words ("Warning", "Info"), read before the message: the colour is never the only signal. No i18n here. */
	label: string;
	/** Extra classes. */
	className?: string;
	/**
	 * The glyph (an svg): it fills the 20 px slot, in the tone's colour. Native: the glyph receives that as a
	 * `className`; an svg icon needs NativeWind's `styled(Icon, { className: { target: false, nativeStyleMapping:
	 * { color: 'color', width: 'width', height: 'height' } } })` (or explicit `color` / `size`): docs/rules/mobile-native.md.
	 */
	children: ReactNode;
};

/** The message. Keep it to one short sentence. */
export type CalloutTextProps = {
	/** Extra classes. */
	className?: string;
	/** The message. */
	children: ReactNode;
};

/** The grey placeholder of a callout while it loads. */
export type CalloutSkeletonProps = {
	/** Extra classes, for the layout and the width. */
	className?: string;
	/** The grey lines of text inside. */
	children?: ReactNode;
};

/** The grey square where the glyph will be, in its 20 px slot. */
export type CalloutIconSkeletonProps = {
	/** Extra classes. */
	className?: string;
};

/** The grey line of text inside a callout skeleton. */
export type CalloutTextSkeletonProps = {
	/**
	 * A Tailwind width class.
	 * @default 'w-2/3'
	 */
	width?: string;
	/** Extra classes. */
	className?: string;
};
