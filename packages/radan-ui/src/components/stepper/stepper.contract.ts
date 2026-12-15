import type { ReactNode } from 'react';

/** The quantity stepper: a controlled number with its − / + buttons and a typed value. Every change is clamped to `min`..`max`. */
export type StepperProps = {
	value: number;
	/** Called with the new number (stepped or typed), already within `min`..`max`. */
	onValueChange: (value: number) => void;
	min?: number;
	max?: number;
	step?: number;
	disabled?: boolean;
	/** True (default): − / + and ↑ ↓ land on the step's grid (from `min`), and a typed number snaps to it on blur. False: they add `step` to the value and keep its decimals (2.95 + 0.1 = 3.05), a typed number stays as typed. */
	snap?: boolean;
	/** Text -> number; NaN when it is not one. Default: comma or point, spaces ignored. */
	parse?: (text: string) => number;
	/** Number -> shown text (a French "1,5", grouped thousands). Default `String(n)`; NaN shows an empty field. */
	format?: (value: number) => string;
	/** The typed field was emptied. Default: counts as `min`. */
	onEmpty?: () => void;
	/** The typed text is not a number (the value is left as it was). The caller may mark it invalid. */
	onInvalid?: () => void;
	/** The accessible name of the group ("Quantity"). */
	accessibilityLabel?: string;
	'aria-labelledby'?: string;
	className?: string;
	/** `Stepper.Decrement`, `Stepper.Value`, `Stepper.Increment`, or one `Stepper.Frame` holding them (+ `Stepper.Unit`). `value` may be NaN (nothing yet): an empty field. */
	children: ReactNode;
};

export type StepperButtonProps = {
	/** The accessible name ("Decrease quantity"): the library has no i18n. */
	accessibilityLabel: string;
	className?: string;
};

export type StepperFrameProps = {
	/** The width of the field. */
	className?: string;
	/** The value, `Stepper.Decrement`, `Stepper.Increment`, then an optional `Stepper.Unit`. */
	children: ReactNode;
};

export type StepperUnitProps = {
	/** The unit ("Ar", "%", "kg"): shown after the buttons and spoken in the value's `aria-valuetext`. */
	children: string;
};

export type StepperValueProps = {
	/** Marks the field invalid (the form rejected it). */
	invalid?: boolean;
	/** The accessible name of the typed value ("Quantity"). */
	accessibilityLabel: string;
	className?: string;
};

export type StepperSkeletonProps = { className?: string };
