/** What a unit implies for a stepper. */
export type StepperUnitDefaults = { step?: number; max?: number };

/**
 * The step (and the cap) a unit implies: `<Stepper {...stepperUnit('%')}>` -> step 0.1, max 100. Ar 1, kg and m³ 0.01;
 * an unknown unit gives nothing, so the Stepper's own defaults apply.
 */
export const stepperUnit = (unit: string): StepperUnitDefaults => {
	if (unit === '%') {
		return { step: 0.1, max: 100 };
	}
	if (unit === 'kg' || unit === 'm³') {
		return { step: 0.01 };
	}
	return unit === 'Ar' ? { step: 1 } : {};
};
