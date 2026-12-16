import type { ReactNode } from 'react';

/** `warning` (`status-warning`) for a point to check, `info` (`status-open-foreground`) for a neutral note. */
export type CalloutTone = 'warning' | 'info';

export type CalloutProps = {
	tone: CalloutTone;
	className?: string;
	/** `Callout.Icon`, then `Callout.Text`. */
	children: ReactNode;
};

export type CalloutIconProps = {
	/** The tone in words ("Warning", "Info"), read before the text: the colour is never the only signal. No i18n here. */
	label: string;
	className?: string;
	/**
	 * The glyph (an svg): it fills the 20 px slot, in the tone's colour. Native: the glyph receives that as a
	 * `className`; an svg icon needs NativeWind's `styled(Icon, { className: { target: false, nativeStyleMapping:
	 * { color: 'color', width: 'width', height: 'height' } } })` (or explicit `color` / `size`): docs/rules/mobile-native.md.
	 */
	children: ReactNode;
};

export type CalloutTextProps = { className?: string; children: ReactNode };

export type CalloutSkeletonProps = { className?: string; children?: ReactNode };
/** The text bone: `width` is a Tailwind width class (`w-2/3`). */
export type CalloutTextSkeletonProps = { width?: string; className?: string };
