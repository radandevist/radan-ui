import { createContext, useContext, type RefObject } from 'react';

export type StepperState = {
	value: number;
	min: number;
	max: number;
	step: number;
	disabled: boolean;
	set: (n: number) => void;
	valueRef: RefObject<HTMLInputElement | null>;
};

export const StepperContext = createContext<StepperState | null>(null);

export const useStepper = () => {
	const state = useContext(StepperContext);
	if (!state) {
		throw new Error('Stepper.Decrement / Value / Increment must be inside <Stepper>');
	}
	return state;
};
