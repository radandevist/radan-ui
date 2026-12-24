import type { ReactNode } from 'react';

/**
 * A single-thumb slider: drag the thumb (or tap the track) to pick a number between `min` and `max`, by `step`.
 * Controlled (`value` + `onValueChange`) or not (`defaultValue`). Compose it:
 * `Slider.Track` (holding `Slider.Range` and `Slider.Thumb`), then an optional `Slider.Marks` of `Slider.Mark`s.
 * Keyboard (web): arrows = one step, Page Up / Down = ten steps, Home / End = min / max.
 */
export type SliderProps = {
	/** The number, when you keep it in your own state. */
	value?: number;
	/** The first number, when the slider keeps its own state. */
	defaultValue?: number;
	/**
	 * The value at the left end.
	 * @default 0
	 */
	min?: number;
	/**
	 * The value at the right end.
	 * @default 100
	 */
	max?: number;
	/**
	 * The gap between two values. The value always lands on the step's grid from `min`, while dragging too.
	 * @default 1
	 */
	step?: number;
	/** Called on every change, also while dragging. */
	onValueChange?: (value: number) => void;
	/** Called once a change is over: the finger or pointer lifted, a key or a screen-reader step done. Save here. */
	onValueCommitted?: (value: number) => void;
	/**
	 * Turns it off. It stays visible but cannot be used.
	 * @default false
	 */
	disabled?: boolean;
	/** The name of the field in a form (web: a hidden input carries the value). */
	name?: string;
	/**
	 * The value as it is spoken, for example "60 percent": the web's `aria-valuetext`, native's `accessibilityValue.text`.
	 * @default String(value)
	 */
	format?: (value: number) => string;
	/** The name of the slider ("Margin"), when no visible label points at it. */
	accessibilityLabel?: string;
	/** The id of a visible label that names the slider (native: `accessibilityLabelledBy`). */
	'aria-labelledby'?: string;
	/** Extra classes, for the layout and the width. */
	className?: string;
	/** `Slider.Track` (with `Slider.Range` and `Slider.Thumb`), then an optional `Slider.Marks`. */
	children: ReactNode;
};

/** The bar and its 44 px touch area: holds `Slider.Range` and `Slider.Thumb`. */
export type SliderTrackProps = {
	/** Extra classes. */
	className?: string;
	/** `Slider.Range` and `Slider.Thumb`. */
	children?: ReactNode;
};

/** The filled part, from `min` to the value (the success tone). */
export type SliderRangeProps = {
	/** Extra classes. */
	className?: string;
};

/** The round handle. */
export type SliderThumbProps = {
	/** Extra classes. */
	className?: string;
};

/** A scale under the track, made of `Slider.Mark`. Decorative: the value is spoken by the slider itself. */
export type SliderMarksProps = {
	/** Extra classes. */
	className?: string;
	/** The `Slider.Mark`s. */
	children: ReactNode;
};

/** One tick of the scale. */
export type SliderMarkProps = {
	/** Where the tick sits, between the slider's `min` and `max`. */
	value: number;
	/** A taller tick (the scale's main steps: 0, 25, 50…). */
	major?: boolean;
	/** The label under the tick ("50"); none for a minor tick. */
	children?: string;
	/** Extra classes. */
	className?: string;
};

/**
 * What only the native `Slider` takes.
 * @platform native
 */
export type SliderNativeOnlyProps = {
	/** The `nativeID` of a visible label `Text`, read as the name of the slider (Android). The web takes `aria-labelledby`. */
	accessibilityLabelledBy?: string;
};

/** The grey placeholder of a slider while it loads. */
export type SliderSkeletonProps = {
	/** Extra classes, for the layout and the width. */
	className?: string;
	/** The grey parts inside. */
	children?: ReactNode;
};

/** The grey line of the scale, under the track. */
export type SliderMarksSkeletonProps = {
	/** Extra classes, for the layout and the width. */
	className?: string;
};
