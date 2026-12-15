import { createContext, useContext, type RefObject } from 'react';

export type StepperState = {
	value: number;
	min: number;
	max: number;
	step: number;
	disabled: boolean;
	snap: boolean;
	/** No `step` was given: it follows the value's decimals. */
	auto: boolean;
	/** Sets a typed number as it is (no clamp). */
	setTyped: (n: number) => void;
	sanitize: (text: string) => string;
	set: (n: number) => void;
	/** The typed field was emptied / is not a number (the `onEmpty` / `onInvalid` props). */
	onEmpty?: () => void;
	onInvalid?: () => void;
	parse: (text: string) => number;
	format: (n: number) => string;
	/** The text of `Stepper.Unit`, for the value's `aria-valuetext`. */
	unit: string | undefined;
	setUnit: (unit: string | undefined) => void;
	/** The text being typed in the value (kept after a blur while `invalid`), or undefined. */
	typing: string | undefined;
	setTyping: (text: string | undefined) => void;
	valueRef: RefObject<HTMLInputElement | null>;
};

export const StepperContext = createContext<StepperState | null>(null);
/** True inside `Stepper.Frame`: the parts take the in-frame look. */
export const FrameContext = createContext(false);

export const useStepper = () => {
	const state = useContext(StepperContext);
	if (!state) {
		throw new Error('Stepper parts must be inside <Stepper>');
	}
	return state;
};
