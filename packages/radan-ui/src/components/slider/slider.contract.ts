import type { ReactNode } from 'react';

/**
 * A single-thumb slider: drag the thumb (or tap the track) to pick a number between `min` and `max`, by `step`.
 * Controlled (`value` + `onValueChange`) or not (`defaultValue`). Compose it:
 * `Slider.Track` (holding `Slider.Range` and `Slider.Thumb`), then an optional `Slider.Marks` of `Slider.Mark`s.
 * Keyboard (web): arrows = one step, Page Up / Down = ten steps, Home / End = min / max.
 */
export type SliderProps = {
	value?: number;
	defaultValue?: number;
	/** Default 0. */
	min?: number;
	/** Default 100. */
	max?: number;
	/** Default 1. The value always lands on the step's grid from `min`, while dragging too. */
	step?: number;
	/** Every change, while dragging too. */
	onValueChange?: (value: number) => void;
	/** Once a change is over: the finger or pointer lifted, a key or a screen-reader step done. */
	onValueCommitted?: (value: number) => void;
	disabled?: boolean;
	/** The form field's name (web: a hidden input carries the value). */
	name?: string;
	/** The value as spoken ("100 %"): the web's `aria-valuetext`, native's `accessibilityValue.text`. Default `String(value)`. */
	format?: (value: number) => string;
	/** The accessible name ("Margin"); or name it with a visible label (`aria-labelledby` web, `accessibilityLabelledBy` native). */
	accessibilityLabel?: string;
	'aria-labelledby'?: string;
	className?: string;
	/** `Slider.Track` (with `Slider.Range` and `Slider.Thumb`), then an optional `Slider.Marks`. */
	children: ReactNode;
};

/** The bar and its 44 px touch area: holds `Slider.Range` and `Slider.Thumb`. */
export type SliderTrackProps = { className?: string; children?: ReactNode };

/** The filled part, from `min` to the value (the success tone). */
export type SliderRangeProps = { className?: string };

/** The round handle. */
export type SliderThumbProps = { className?: string };

/** The scale under the track: `Slider.Mark`s. Decorative: the value is spoken by the slider itself. */
export type SliderMarksProps = { className?: string; children: ReactNode };

export type SliderMarkProps = {
	/** Where the tick sits, between the slider's `min` and `max`. */
	value: number;
	/** A taller tick (the scale's main steps: 0, 25, 50…). */
	major?: boolean;
	/** The label under the tick ("50"); none for a minor tick. */
	children?: string;
	className?: string;
};

export type SliderSkeletonProps = { className?: string; children?: ReactNode };
