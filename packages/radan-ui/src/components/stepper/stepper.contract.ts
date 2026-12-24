import type { ComponentPropsWithRef, ReactNode } from 'react';

/** The quantity stepper: a controlled number with its − / + buttons and a typed value. − / + / ↑ ↓ and a blur clamp to `min`..`max`; what is being typed is passed as typed, so a form can reject it. */
export type StepperProps = {
	/** The number shown. Pass `NaN` for an empty field. */
	value: number;
	/** Called on every change: stepped (within `min`..`max`) or typed (as typed, clamped when the field loses focus). A held button fires many: debounce it if each change saves. */
	onValueChange: (value: number) => void;
	/**
	 * The lowest value. The minus button stops there.
	 * @default 0
	 */
	min?: number;
	/**
	 * The highest value. The plus button stops there.
	 * @default Infinity
	 */
	max?: number;
	/** How much one tap adds. Without it, the step follows the decimals of the value: 12.5 moves by 0.1 (at most 2 decimals, else 1) and nothing snaps to a grid. */
	step?: number;
	/**
	 * Turns it off. It stays visible but cannot be used.
	 * @default false
	 */
	disabled?: boolean;
	/**
	 * With a `step`, − / + and ↑ ↓ land on the step's grid (from `min`), and a typed number snaps to it on blur. Set it to `false` to add `step` to the value and keep its decimals (2.95 + 0.1 = 3.05).
	 * @default true
	 */
	snap?: boolean;
	/** Reads the typed text. Return `NaN` when it is not a number. Default: comma or point, spaces ignored. */
	parse?: (text: string) => number;
	/** Writes the number in the field (a French "1,5", grouped thousands). `NaN` shows an empty field. Default `String(n)`. */
	format?: (value: number) => string;
	/** Cleans the text while the person types (digits only: `(t) => t.replace(/\D/g, '')`). Default: as typed. */
	sanitize?: (text: string) => string;
	/** The typed field was emptied. Default: counts as `min`. */
	onEmpty?: () => void;
	/** The typed text is not a number (the value is left as it was). The caller may mark it invalid. */
	onInvalid?: () => void;
	/** The accessible name of the group ("Quantity"). */
	accessibilityLabel?: string;
	/** The id of a visible label that names the group. */
	'aria-labelledby'?: string;
	/** Extra classes, for the layout and the width. */
	className?: string;
	/** `Stepper.Decrement`, `Stepper.Value`, `Stepper.Increment`, or one `Stepper.Frame` holding them (+ `Stepper.Unit`). */
	children: ReactNode;
};

/** A button that steps the value: `Stepper.Decrement` (−) and `Stepper.Increment` (+). */
export type StepperButtonProps = {
	/** The accessible name ("Decrease quantity", "Increase quantity"): the library has no i18n. */
	accessibilityLabel: string;
	/** Extra classes, for the layout and the size. */
	className?: string;
};

/** Puts the buttons inside one field. Without it, the three parts stand side by side. */
export type StepperFrameProps = {
	/** The width of the field. */
	className?: string;
	/** The value, `Stepper.Decrement`, `Stepper.Increment`, then an optional `Stepper.Unit`. */
	children: ReactNode;
};

/** A short unit after the buttons. It is read aloud with the value. Use it inside a `Stepper.Frame`. */
export type StepperUnitProps = {
	/** The unit ("Ar", "%", "kg"): shown after the buttons and spoken in the value's `aria-valuetext`. */
	children: string;
};

/** The typed number. The input's own props pass through (id, name, placeholder, aria-describedby, onBlur, onKeyDown, inputMode, ref…); the Stepper owns the value, role and aria-value*. */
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
	/**
	 * The form rejected the number. The typed text stays, so the person can fix it: a blur keeps it and does not clamp it.
	 * @default false
	 */
	invalid?: boolean;
};

/**
 * What only the native `Stepper` takes.
 * @platform native
 */
export type StepperNativeOnlyProps = {
	/** The `nativeID` of a visible label `Text`, read as the name of the stepper (Android). The web takes `aria-labelledby`. */
	accessibilityLabelledBy?: string;
};

/** What `Stepper.Value` takes on both platforms. On the web they are the `input` element's props; a focus callback without a parameter works on both. */
export type StepperValueSharedProps = {
	/** A hint inside the empty field. It does not replace a name. */
	placeholder?: string;
	/**
	 * The phone keyboard: digits only, or digits with a decimal separator.
	 * @default 'numeric' when you pass a whole-number `step`, 'decimal' otherwise.
	 */
	inputMode?: 'numeric' | 'decimal';
	/** Extra classes. */
	className?: string;
	/** Called when the field gets the focus. */
	onFocus?: () => void;
	/** Called when the field loses the focus. */
	onBlur?: () => void;
};

/**
 * What only the native `Stepper.Value` takes. The web one takes the `input` element's props instead.
 * @platform native
 */
export type StepperValueNativeOnlyProps = {
	/** What the screen reader says after the name. `invalid` is visual only on native: give the error in words here. */
	accessibilityHint?: string;
	/** The id a visible label `Text` points at, to name the field (`accessibilityLabelledBy`). */
	nativeID?: string;
	/** The id tests use to find the field. */
	testID?: string;
};

/** The grey placeholder of a stepper while it loads: the three parts side by side. */
export type StepperSkeletonProps = {
	/** Extra classes, for the layout and the width. */
	className?: string;
};

/** The grey placeholder of the framed field: one single block, as large as the frame. */
export type StepperSkeletonFrameProps = {
	/** Extra classes, for the layout and the width. */
	className?: string;
};
