/* oxlint-disable react-doctor/no-multi-component-file -- compound component: its parts live beside the root (docs/rules/composition.md) */
import { useContext, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';

import { cn } from '../../lib/cn';
import { Button } from '../button/button.web';
import { FrameContext, StepperContext, useStepper } from './stepper.context';
import type {
	StepperButtonProps,
	StepperFrameProps,
	StepperProps,
	StepperUnitProps,
	StepperValueProps,
} from './stepper.contract';
import { autoStep, clamp, formatNumber, parseNumber } from './stepper.math';
import { StepperSkeleton } from './stepper.skeleton.web';
import { leaveField, stepBy, stepFrom, typeText, useHold, useTypingReset } from './stepper.typing';
import { stepperFrame, stepperFrameValue, stepperRoot, stepperUnitText, stepperValue } from './stepper.variants';

const asTyped = (text: string) => text;

// 40 px visible (icon-lg), 44 px touch target through an invisible ::after. In the frame: 24 px (28 px below md), the
// ::after reaching 44 px below md.
const touch =
	"relative touch-manipulation select-none [-webkit-touch-callout:none] after:absolute after:-inset-0.5 after:content-['']";
const frameTouch =
	"touch-manipulation select-none [-webkit-touch-callout:none] size-6 rounded-[6px] max-md:size-7 max-md:after:absolute max-md:after:-inset-x-0.5 max-md:after:-inset-y-[9px] max-md:after:content-['']";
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
	step: stepProp,
	disabled = false,
	snap: snapProp = true,
	sanitize = asTyped,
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
	const [typing, setTyping] = useState<string>();
	const auto = stepProp === undefined;
	const step = stepProp ?? autoStep(value);
	const snap = snapProp && !auto;
	return (
		<StepperContext
			value={{
				value,
				min,
				max,
				step,
				disabled,
				snap,
				auto,
				sanitize,
				parse,
				format,
				onEmpty,
				onInvalid,
				unit,
				setUnit,
				typing,
				setTyping,
				valueRef,
				set: (n) => onValueChange(clamp(n, min, max)),
				setTyped: onValueChange,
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
				'has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-50 forced-colors:focus-within:outline-2 forced-colors:focus-within:outline-ring',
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
	const { value, min, max, disabled, valueRef, set, setTyping } = state;
	// An empty field (NaN) has nothing to take from; « + » starts it.
	const atBound = direction === 1 ? value >= max : !(value > min);
	const off = disabled || atBound;
	// A hold steps from the value it just set: renders may lag behind the timer.
	const held = useRef(value);
	const tick = () => {
		const next = stepFrom(held.current, direction, state);
		held.current = next;
		setTyping(undefined);
		set(next);
		return direction === 1 ? next < max : next > min;
	};
	const { start, stop, repeated } = useHold(tick, off);
	// The pointer type of the press being handled (until its click); the last touch decides the context menu.
	const pointer = useRef<string>(undefined);
	const lastTouch = useRef(false);
	return (
		<Button
			variant="outline"
			size={framed ? 'icon-xs' : 'icon-lg'}
			accessibilityLabel={accessibilityLabel}
			disabled={off}
			// A mouse press steps at once and repeats while held; its click (detail > 0) adds nothing. A touch steps on its
			// click, unless the hold already repeated: a swipe that becomes a scroll (pointercancel) never steps. A key
			// press clicks with detail 0: one step per key repeat, and a button disabled at its bound hands its keyboard
			// focus to the value. A pointer press never focuses the field (the phone's keyboard would open).
			onPointerDown={(e) => {
				if (e.button > 0) {
					return;
				}
				pointer.current = e.pointerType || 'mouse';
				lastTouch.current = e.pointerType === 'touch';
				held.current = value;
				start(e.pointerType !== 'touch');
			}}
			onPointerUp={stop}
			onPointerCancel={() => {
				pointer.current = undefined;
				stop();
			}}
			onPointerLeave={(e) => {
				// A mouse leaving mid-press gets no click; a touch's leave comes before its click.
				if (e.pointerType !== 'touch') {
					pointer.current = undefined;
				}
				stop();
			}}
			onBlur={stop}
			// Only the touch long-press menu is blocked: the desktop right-click menu stays.
			onContextMenu={(e) => {
				if (lastTouch.current) {
					e.preventDefault();
				}
			}}
			onClick={(e) => {
				if (off) {
					return;
				}
				held.current = value;
				if (e.detail === 0) {
					if (!tick()) {
						valueRef.current?.focus();
					}
				} else {
					// A click with no pointerdown (some assistive tech) steps once; a mouse press stepped already.
					const type = pointer.current;
					pointer.current = undefined;
					if ((type === undefined || type === 'touch') && !repeated()) {
						tick();
					}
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

/** The typed value. While it has focus it shows what is typed, passed to the form as typed (an emptied field counts as `min`); on blur the value is clamped (and snapped to the grid) and shown as a number again, unless the field is `invalid`: then the typed text stays. ↑ ↓ step. */
const StepperValue = ({
	accessibilityLabel,
	invalid,
	className,
	ref,
	onBlur,
	onFocus,
	onKeyDown,
	inputMode,
	...rest
}: StepperValueProps) => {
	const state = useStepper();
	const framed = useContext(FrameContext);
	const { value, min, max, step, disabled, auto, unit, valueRef, format, typing } = state;
	const [focused, setFocused] = useState(false);
	useTypingReset(invalid, focused, state);
	// An `autoFocus` field has the focus before any handler is attached.
	useLayoutEffect(() => setFocused(document.activeElement === valueRef.current), [valueRef]);
	// SAFETY: the handle is read after mount, when `valueRef` holds the input. The caller's ref gets the same node.
	useImperativeHandle(ref, () => valueRef.current as HTMLInputElement);
	const shown = format(value);
	return (
		<input
			autoComplete="off"
			{...rest}
			ref={valueRef}
			role="spinbutton"
			aria-valuemin={Number.isFinite(min) ? min : undefined}
			aria-valuemax={Number.isFinite(max) ? max : undefined}
			aria-valuenow={Number.isNaN(value) ? undefined : value}
			aria-valuetext={unit && shown ? `${shown} ${unit}` : undefined}
			aria-invalid={invalid || undefined}
			data-slot="stepper-value"
			aria-label={accessibilityLabel}
			inputMode={inputMode ?? (Number.isInteger(step) && !auto ? 'numeric' : 'decimal')}
			disabled={disabled}
			value={typing ?? shown}
			onChange={(e) => typeText(e.target.value, state)}
			onKeyDown={(e) => {
				if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && !e.nativeEvent.isComposing) {
					e.preventDefault();
					stepBy(e.key === 'ArrowUp' ? 1 : -1, state);
				}
				onKeyDown?.(e);
			}}
			onFocus={(e) => {
				setFocused(true);
				onFocus?.(e);
			}}
			onBlur={(e) => {
				setFocused(false);
				leaveField(invalid, state);
				onBlur?.(e);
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

export type {
	StepperButtonProps,
	StepperFrameProps,
	StepperProps,
	StepperSkeletonProps,
	StepperUnitProps,
	StepperValueProps,
} from './stepper.contract';
