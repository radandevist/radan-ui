import { useContext, useEffect, useRef, useState } from 'react';

import { cn } from '../../lib/cn';
import { Button } from '../button/button.web';
import { FrameContext, StepperContext, useStepper, type StepperState } from './stepper.context';
import type {
	StepperButtonProps,
	StepperFrameProps,
	StepperProps,
	StepperUnitProps,
	StepperValueProps,
} from './stepper.contract';
import { clamp, formatNumber, parseNumber, snapToGrid, stepFree } from './stepper.math';
import { StepperSkeleton } from './stepper.skeleton.web';
import { stepperFrame, stepperFrameValue, stepperRoot, stepperUnitText, stepperValue } from './stepper.variants';

// The value one step from `n` (a NaN value steps from 0), within the bounds.
const stepFrom = (n: number, direction: 1 | -1, { step, min, max, snap }: StepperState) => {
	const from = Number.isNaN(n) ? 0 : n;
	return clamp(snap ? snapToGrid(from + direction * step, step, min) : stepFree(from, direction * step), min, max);
};

// 40 px visible (icon-lg), 44 px touch target through an invisible ::after. In the frame: 24 px (28 px below md), the
// ::after reaching 44 px below md.
const touch = "relative after:absolute after:-inset-0.5 after:content-['']";
const frameTouch =
	"size-6 rounded-[6px] max-md:size-7 max-md:after:absolute max-md:after:-inset-x-0.5 max-md:after:-inset-y-[9px] max-md:after:content-['']";
const Glyph = ({ plus, className }: { plus?: boolean; className?: string }) => (
	<svg
		aria-hidden
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={2}
		strokeLinecap="round"
		className={className}
	>
		<path d={plus ? 'M5 12h14M12 5v14' : 'M5 12h14'} />
	</svg>
);

const StepperRoot = ({
	value,
	onValueChange,
	min = 0,
	max = Infinity,
	step = 1,
	disabled = false,
	snap = true,
	parse = parseNumber,
	format = formatNumber,
	onEmpty,
	onInvalid,
	accessibilityLabel,
	'aria-labelledby': labelledBy,
	className,
	children,
}: StepperProps) => {
	const valueRef = useRef<HTMLInputElement>(null);
	const [unit, setUnit] = useState<string>();
	return (
		<StepperContext
			value={{
				value,
				min,
				max,
				step,
				disabled,
				snap,
				parse,
				format,
				onEmpty,
				onInvalid,
				unit,
				setUnit,
				valueRef,
				set: (n) => onValueChange(clamp(n, min, max)),
			}}
		>
			<div
				role="group"
				aria-label={accessibilityLabel}
				aria-labelledby={labelledBy}
				data-slot="stepper"
				className={cn(stepperRoot, className)}
			>
				{children}
			</div>
		</StepperContext>
	);
};

/** `Stepper.Frame`: the Input's frame around value · − · + · unit (the in-frame look of a number field). */
const StepperFrame = ({ className, children }: StepperFrameProps) => (
	<FrameContext value>
		<div
			data-slot="stepper-frame"
			className={cn(
				stepperFrame,
				'transition-[color,box-shadow,background-color] focus-within:border-ring focus-within:bg-background focus-within:ring-3 focus-within:ring-ring/30',
				'has-[[aria-invalid=true]]:border-field-invalid has-[[aria-invalid=true]]:ring-3 has-[[aria-invalid=true]]:ring-field-invalid-ring',
				'has-[[aria-invalid=true]]:focus-within:border-destructive has-[[aria-invalid=true]]:focus-within:ring-destructive',
				'has-disabled:cursor-not-allowed has-disabled:opacity-50',
				className,
			)}
		>
			{children}
		</div>
	</FrameContext>
);

/** `Stepper.Unit`: the unit after the buttons ("Ar", "%"). Spoken with the value. */
const StepperUnit = ({ children }: StepperUnitProps) => {
	const { setUnit } = useStepper();
	useEffect(() => {
		setUnit(children);
		return () => setUnit(undefined);
	}, [children, setUnit]);
	return (
		<span data-slot="stepper-unit" className={stepperUnitText}>
			{children}
		</span>
	);
};

const StepperButton = ({ direction, accessibilityLabel, className }: StepperButtonProps & { direction: 1 | -1 }) => {
	const state = useStepper();
	const framed = useContext(FrameContext);
	const { value, min, max, disabled, valueRef, set } = state;
	const atBound = direction === 1 ? value >= max : value <= min;
	return (
		<Button
			variant="outline"
			size={framed ? 'icon-xs' : 'icon-lg'}
			accessibilityLabel={accessibilityLabel}
			disabled={disabled || atBound}
			onPress={() => {
				const next = stepFrom(value, direction, state);
				set(next);
				// A button that becomes disabled at its bound would drop the keyboard focus: the value takes it.
				if (direction === 1 ? next >= max : next <= min) {
					valueRef.current?.focus();
				}
			}}
			className={cn(framed ? frameTouch : touch, className)}
		>
			<Glyph plus={direction === 1} className={framed ? 'size-3.5 max-md:size-4' : undefined} />
		</Button>
	);
};

const StepperDecrement = (props: StepperButtonProps) => <StepperButton direction={-1} {...props} />;
const StepperIncrement = (props: StepperButtonProps) => <StepperButton direction={1} {...props} />;

/** The typed value. While it has focus it shows what is typed (an emptied field stays empty, and counts as `min`); on blur it shows the number again. ↑ ↓ step. */
const StepperValue = ({ accessibilityLabel, invalid, className }: StepperValueProps) => {
	const state = useStepper();
	const framed = useContext(FrameContext);
	const { value, min, max, step, disabled, snap, unit, valueRef, parse, format, set } = state;
	const [typing, setTyping] = useState<string>();
	const shown = format(value);
	return (
		<input
			ref={valueRef}
			role="spinbutton"
			aria-valuemin={Number.isFinite(min) ? min : undefined}
			aria-valuemax={Number.isFinite(max) ? max : undefined}
			aria-valuenow={Number.isNaN(value) ? undefined : value}
			aria-valuetext={unit && shown ? `${shown} ${unit}` : undefined}
			aria-invalid={invalid || undefined}
			data-slot="stepper-value"
			aria-label={accessibilityLabel}
			inputMode={Number.isInteger(step) ? 'numeric' : 'decimal'}
			autoComplete="off"
			disabled={disabled}
			value={typing ?? shown}
			onChange={(e) => {
				const text = e.target.value;
				setTyping(text);
				if (text.trim() === '') {
					if (state.onEmpty) {
						state.onEmpty();
					} else {
						set(Number.isFinite(min) ? min : 0);
					}
					return;
				}
				const n = parse(text);
				if (Number.isFinite(n)) {
					set(n);
				} else {
					state.onInvalid?.();
				}
			}}
			onKeyDown={(e) => {
				if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && !e.nativeEvent.isComposing) {
					e.preventDefault();
					setTyping(undefined);
					set(stepFrom(Number.isNaN(value) ? value : clamp(value, min, max), e.key === 'ArrowUp' ? 1 : -1, state));
				}
			}}
			onBlur={() => {
				// With the grid, the typed number lands on the step's grid once typing is over, not while it goes on; a blur
				// without typing changes nothing.
				if (snap && typing !== undefined && !Number.isNaN(value)) {
					set(snapToGrid(value, step, min));
				}
				setTyping(undefined);
			}}
			className={cn(
				framed ? stepperFrameValue : stepperValue,
				'outline-hidden disabled:opacity-50',
				!framed && 'focus-visible:ring-3 focus-visible:ring-ring/30',
				className,
			)}
		/>
	);
};

/** `Stepper.Frame` / `Stepper.Unit` give the in-frame field; `Stepper.Skeleton` (and `.Frame`) the silhouettes. */
export const Stepper = Object.assign(StepperRoot, {
	Decrement: StepperDecrement,
	Value: StepperValue,
	Increment: StepperIncrement,
	Frame: StepperFrame,
	Unit: StepperUnit,
	Skeleton: StepperSkeleton,
});

export { stepperUnit } from './stepper.units';
export type {
	StepperButtonProps,
	StepperFrameProps,
	StepperProps,
	StepperSkeletonProps,
	StepperUnitProps,
	StepperValueProps,
} from './stepper.contract';
