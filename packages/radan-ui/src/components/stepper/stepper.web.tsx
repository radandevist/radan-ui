import { useState } from 'react';

import { cn } from '../../lib/cn';
import { Button } from '../button/button.web';
import { StepperContext, useStepper } from './stepper.context';
import type { StepperButtonProps, StepperProps, StepperValueProps } from './stepper.contract';
import { StepperSkeleton } from './stepper.skeleton.web';
import { stepperRoot, stepperValue } from './stepper.variants';

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
// Rounds away float noise (0.1 + 0.2) to the step's decimals.
const round = (n: number, step: number) => Number(n.toFixed(Math.max(0, Math.ceil(-Math.log10(step) - 1e-9))));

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
	className,
	children,
}: StepperProps) => (
	<StepperContext value={{ value, min, max, step, disabled, set: (n) => onValueChange(clamp(n, min, max)) }}>
		<div role="group" data-slot="stepper" className={cn(stepperRoot, className)}>
			{children}
		</div>
	</StepperContext>
);

const StepperButton = ({ direction, accessibilityLabel, className }: StepperButtonProps & { direction: 1 | -1 }) => {
	const { value, min, max, step, disabled, set } = useStepper();
	const atBound = direction === 1 ? value >= max : value <= min;
	return (
		<Button
			variant="outline"
			size="icon-lg"
			accessibilityLabel={accessibilityLabel}
			disabled={disabled || atBound}
			onPress={() => set(round(value + direction * step, step))}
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
	const { value, min, max, step, disabled, set } = useStepper();
	const [typing, setTyping] = useState<string>();
	return (
		<input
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
				set(text.trim() === '' || Number.isNaN(n) ? min : n);
			}}
			onKeyDown={(e) => {
				if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && !e.nativeEvent.isComposing) {
					e.preventDefault();
					setTyping(undefined);
					set(round(clamp(value, min, max) + (e.key === 'ArrowUp' ? step : -step), step));
				}
			}}
			onBlur={() => setTyping(undefined)}
			className={cn(
				stepperValue,
				'rounded-control outline-hidden focus-visible:ring-3 focus-visible:ring-ring/30 disabled:opacity-50',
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
