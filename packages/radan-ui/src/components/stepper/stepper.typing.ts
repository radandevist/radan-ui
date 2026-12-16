import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';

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

/** Press-and-hold: the first step is at the press, the repeat starts after 400 ms, then speeds up (150 → 100 → 60 → 40 ms). */
export const HOLD_DELAY = 400;
export const holdInterval = (repeats: number) => {
	if (repeats < 4) {
		return 150;
	}
	if (repeats < 9) {
		return 100;
	}
	return repeats < 17 ? 60 : 40;
};

/**
 * Press-and-hold for a step button, shared by web and native. `tick` makes one step and returns whether more room is
 * left (false at the bound). `start(immediate)` ticks at once when `immediate`, then repeats after the delay; a touch
 * starts without a step (a scroll may take it) and steps on its click / press unless `repeated()` says the hold did.
 * `stop` is for the release, the leave, the blur; `release` (native) also forgets a repeat once `onPress` had its turn.
 * The repeat also stops by itself when `off` turns true (disabled) and on unmount.
 */
export const useHold = (tick: () => boolean, off: boolean) => {
	const latest = useRef(tick);
	useLayoutEffect(() => {
		latest.current = tick;
	});
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
	const forget = useRef<ReturnType<typeof setTimeout>>(undefined);
	const did = useRef(false);
	const stop = useCallback(() => {
		clearTimeout(timer.current);
		timer.current = undefined;
	}, []);
	const start = useCallback(
		(immediate: boolean) => {
			stop();
			did.current = false;
			if (immediate && !latest.current()) {
				return;
			}
			let repeats = 0;
			const run = () => {
				did.current = true;
				if (!latest.current()) {
					timer.current = undefined;
					return;
				}
				timer.current = setTimeout(run, holdInterval(repeats++));
			};
			timer.current = setTimeout(run, HOLD_DELAY);
		},
		[stop],
	);
	/** Whether the last hold repeated (the tap's own step is then already done); read once. */
	const repeated = useCallback(() => {
		const r = did.current;
		did.current = false;
		return r;
	}, []);
	const release = useCallback(() => {
		stop();
		clearTimeout(forget.current);
		forget.current = setTimeout(() => {
			did.current = false;
		}, 0);
	}, [stop]);
	useEffect(() => {
		if (off) {
			stop();
			did.current = false;
		}
	}, [off, stop]);
	useEffect(
		() => () => {
			stop();
			clearTimeout(forget.current);
		},
		[stop],
	);
	return { start, stop, release, repeated };
};
