import { useRef, useState } from 'react';

import { cn } from '../../lib/cn';
import { Button } from '../button/button.web';
import { StepperContext, useStepper } from './stepper.context';
import type { StepperButtonProps, StepperProps, StepperValueProps } from './stepper.contract';
import { StepperSkeleton } from './stepper.skeleton.web';
import { stepperRoot, stepperValue } from './stepper.variants';

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
// Decimal places of a number, exponent notation included (1e-7 -> 7).
const decimals = (n: number) => {
	const [mantissa = '', exp = '0'] = String(n).split('e');
	return Math.max(0, (mantissa.split('.')[1] ?? '').length - Number(exp));
};
// The nearest value on the step's grid (counted from `min` when it is finite), without float noise.
const snap = (n: number, step: number, min: number) => {
	const base = Number.isFinite(min) ? min : 0;
	return Number((base + Math.round((n - base) / step) * step).toFixed(Math.max(decimals(step), decimals(base))));
};

// 40 px visible (icon-lg), 44 px touch target through an invisible ::after.
const touch = "relative after:absolute after:-inset-0.5 after:content-['']";
const Glyph = ({ plus }: { plus?: boolean }) => (
	<svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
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
	accessibilityLabel,
	'aria-labelledby': labelledBy,
	className,
	children,
}: StepperProps) => {
	const valueRef = useRef<HTMLInputElement>(null);
	return (
		<StepperContext
			value={{ value, min, max, step, disabled, valueRef, set: (n) => onValueChange(clamp(n, min, max)) }}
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

const StepperButton = ({ direction, accessibilityLabel, className }: StepperButtonProps & { direction: 1 | -1 }) => {
	const { value, min, max, step, disabled, valueRef, set } = useStepper();
	const atBound = direction === 1 ? value >= max : value <= min;
	return (
		<Button
			variant="outline"
			size="icon-lg"
			accessibilityLabel={accessibilityLabel}
			disabled={disabled || atBound}
			onPress={() => {
				const next = clamp(snap(value + direction * step, step, min), min, max);
				set(next);
				// A button that becomes disabled at its bound would drop the keyboard focus: the value takes it.
				if (direction === 1 ? next >= max : next <= min) {
					valueRef.current?.focus();
				}
			}}
			className={cn(touch, className)}
		>
			<Glyph plus={direction === 1} />
		</Button>
	);
};

const StepperDecrement = (props: StepperButtonProps) => <StepperButton direction={-1} {...props} />;
const StepperIncrement = (props: StepperButtonProps) => <StepperButton direction={1} {...props} />;

/** The typed value. While it has focus it shows what is typed (an emptied field stays empty, and counts as `min`); on blur it shows the number again. ↑ ↓ step. */
const StepperValue = ({ accessibilityLabel, className }: StepperValueProps) => {
	const { value, min, max, step, disabled, valueRef, set } = useStepper();
	const [typing, setTyping] = useState<string>();
	return (
		<input
			ref={valueRef}
			role="spinbutton"
			aria-valuemin={Number.isFinite(min) ? min : undefined}
			aria-valuemax={Number.isFinite(max) ? max : undefined}
			aria-valuenow={value}
			data-slot="stepper-value"
			aria-label={accessibilityLabel}
			inputMode={Number.isInteger(step) ? 'numeric' : 'decimal'}
			autoComplete="off"
			disabled={disabled}
			value={typing ?? String(value)}
			onChange={(e) => {
				const text = e.target.value;
				setTyping(text);
				const n = Number(text.replace(',', '.'));
				if (text.trim() === '') {
					set(Number.isFinite(min) ? min : 0);
				} else if (Number.isFinite(n)) {
					set(n);
				}
			}}
			onKeyDown={(e) => {
				if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && !e.nativeEvent.isComposing) {
					e.preventDefault();
					setTyping(undefined);
					set(snap(clamp(value, min, max) + (e.key === 'ArrowUp' ? step : -step), step, min));
				}
			}}
			onBlur={() => {
				// The typed number lands on the step's grid once typing is over, not while it goes on; a blur without typing
				// changes nothing.
				if (typing !== undefined) {
					set(snap(value, step, min));
				}
				setTyping(undefined);
			}}
			className={cn(
				stepperValue,
				'outline-hidden focus-visible:ring-3 focus-visible:ring-ring/30 disabled:opacity-50',
				className,
			)}
		/>
	);
};

/** `Stepper.Skeleton`: the silhouette of − / value / +. */
export const Stepper = Object.assign(StepperRoot, {
	Decrement: StepperDecrement,
	Value: StepperValue,
	Increment: StepperIncrement,
	Skeleton: StepperSkeleton,
});

export type { StepperButtonProps, StepperProps, StepperSkeletonProps, StepperValueProps } from './stepper.contract';
