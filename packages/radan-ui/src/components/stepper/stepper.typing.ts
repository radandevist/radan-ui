import { useEffect, useRef } from 'react';

import type { StepperState } from './stepper.context';
import { clamp, snapToGrid, stepFree } from './stepper.math';

// The typed value's behaviour, shared by the web input and the native TextInput (no platform import here).

/** The value one step from `n` (a NaN value steps from 0), within the bounds. */
export const stepFrom = (n: number, direction: 1 | -1, { step, min, max, snap }: StepperState) => {
	const from = Number.isNaN(n) ? 0 : n;
	return clamp(snap ? snapToGrid(from + direction * step, step, min) : stepFree(from, direction * step), min, max);
};

/** An arrow key or a screen reader's adjust: what is typed gives way to the stepped value, which is returned. */
export const stepBy = (direction: 1 | -1, state: StepperState) => {
	const { value, min, max } = state;
	const next = stepFrom(Number.isNaN(value) ? value : clamp(value, min, max), direction, state);
	state.setTyping(undefined);
	state.set(next);
	return next;
};

/** The text changed: shown as typed; passed as typed (an emptied field counts as `min`, unless `onEmpty`). */
export const typeText = (raw: string, state: StepperState) => {
	const text = state.sanitize(raw);
	state.setTyping(text);
	if (text.trim() === '') {
		if (state.onEmpty) {
			state.onEmpty();
		} else {
			state.set(Number.isFinite(state.min) ? state.min : 0);
		}
		return;
	}
	const n = state.parse(text);
	if (Number.isFinite(n)) {
		state.setTyped(n);
	} else {
		state.onInvalid?.();
	}
};

/**
 * The field lost focus. A rejected (invalid) text stays as typed, for the form to show. Otherwise the typed number is
 * clamped and, with a grid, lands on it once typing is over, not while it goes on; a blur without typing changes nothing.
 */
export const leaveField = (invalid: boolean | undefined, state: StepperState) => {
	const { typing, value, min, max, snap, step } = state;
	if (invalid) {
		return;
	}
	if (typing !== undefined && !Number.isNaN(value)) {
		state.set(snap ? snapToGrid(clamp(value, min, max), step, min) : value);
	}
	state.setTyping(undefined);
};

/** A value set from elsewhere (a button, a form reset) or an `invalid` that is lifted shows through while the field has no focus. */
export const useTypingReset = (invalid: boolean | undefined, focused: boolean, state: StepperState) => {
	const { value, typing, setTyping } = state;
	const seen = useRef({ value, invalid });
	useEffect(() => {
		const valueMoved = !Object.is(seen.current.value, value);
		const lifted = seen.current.invalid && !invalid;
		seen.current = { value, invalid };
		if (!focused && typing !== undefined && (valueMoved || lifted)) {
			setTyping(undefined);
		}
	}, [value, invalid, focused, typing, setTyping]);
};
