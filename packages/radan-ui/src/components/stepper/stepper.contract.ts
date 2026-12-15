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
	/** The accessible name of the group ("Quantity"). */
	accessibilityLabel?: string;
	'aria-labelledby'?: string;
	className?: string;
	/** `Stepper.Decrement`, `Stepper.Value`, `Stepper.Increment`. */
	children: ReactNode;
};

export type StepperButtonProps = {
	/** The accessible name ("Decrease quantity"): the library has no i18n. */
	accessibilityLabel: string;
	className?: string;
};

export type StepperValueProps = {
	/** The accessible name of the typed value ("Quantity"). */
	accessibilityLabel: string;
	className?: string;
};

export type StepperSkeletonProps = { className?: string };
