import type { ComponentPropsWithRef, ReactNode } from 'react';

/** The quantity stepper: a controlled number with its − / + buttons and a typed value. − / + / ↑ ↓ and a blur clamp to `min`..`max`; what is being typed is passed as typed, so a form can reject it. */
export type StepperProps = {
	value: number;
	/** Called with the new number: stepped (within `min`..`max`) or typed (as typed, clamped when the field loses focus). */
	onValueChange: (value: number) => void;
	min?: number;
	max?: number;
	/** The step. Without it: the held value's decimals (12.5 steps by 0.1, at most 2 decimals, else 1) and nothing snaps to a grid. */
	step?: number;
	disabled?: boolean;
	/** True (default, with a `step`): − / + and ↑ ↓ land on the step's grid (from `min`), and a typed number snaps to it on blur. False, or no `step`: they add `step` to the value and keep its decimals (2.95 + 0.1 = 3.05), a typed number stays as typed. */
	snap?: boolean;
	/** Text -> number; NaN when it is not one. Default: comma or point, spaces ignored. */
	parse?: (text: string) => number;
	/** Number -> shown text (a French "1,5", grouped thousands). Default `String(n)`; NaN shows an empty field. */
	format?: (value: number) => string;
	/** Cleans the text as it is typed (digits only: `(t) => t.replace(/\D/g, '')`). Default: as typed. */
	sanitize?: (text: string) => string;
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

/** The input's own props pass through (id, name, placeholder, aria-describedby, onBlur, onKeyDown, inputMode, ref…); the Stepper owns the value, role and aria-value*. */
export type StepperValueProps = Omit<
	ComponentPropsWithRef<'input'>,
	| 'value'
	| 'defaultValue'
	| 'onChange'
	| 'role'
	| 'type'
	| 'disabled'
	| 'aria-label'
	| 'aria-valuemin'
	| 'aria-valuemax'
	| 'aria-valuenow'
	| 'aria-valuetext'
> & {
	/** The accessible name of the typed value ("Quantity"). */
	accessibilityLabel: string;
	/** Marks the field invalid (the form rejected it). While set, a blur keeps the typed text and does not clamp it. */
	invalid?: boolean;
};

export type StepperSkeletonProps = { className?: string };
