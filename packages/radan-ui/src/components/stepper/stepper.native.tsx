import { createContext, useContext, useEffect, useMemo, useRef, useState, type ComponentRef, type Ref } from 'react';
import { AccessibilityInfo, Platform, Pressable, Text, View, type TextInput as RNTextInput } from 'react-native';

import { cn } from '../../lib/cn';
import { fieldClasses, TextInput } from '../../lib/text-input.native';
import { buttonVariants } from '../button/button.variants';
import { inputNativeFocusRing, inputNativeText } from '../input/input.variants';
import { FrameContext, StepperContext, useStepper } from './stepper.context';
import type {
	StepperButtonProps,
	StepperFrameProps,
	StepperNativeOnlyProps,
	StepperProps,
	StepperUnitProps,
	StepperValueNativeOnlyProps,
	StepperValueSharedProps,
} from './stepper.contract';
import { autoStep, clamp, formatNumber, parseNumber } from './stepper.math';
import { StepperSkeleton } from './stepper.skeleton.native';
import { leaveField, stepBy, stepFrom, typeText, useHold, useTypingReset } from './stepper.typing';
import {
	stepperFrame,
	stepperFrameValue,
	stepperNativeFocus,
	stepperNativeFrameButton,
	stepperNativeFrameHeight,
	stepperNativeValue,
	stepperNativeValueBox,
	stepperNativeGlyphBar,
	stepperNativeGlyphPost,
	stepperNativeInvalid,
	stepperNativeInvalidFocus,
	stepperRoot,
	stepperUnitText,
} from './stepper.variants';

/** The shared props; `aria-labelledby` (DOM) is `accessibilityLabelledBy` here, the `nativeID` of a visible label Text (Android). */
export type StepperNativeProps = Omit<StepperProps, 'aria-labelledby'> & StepperNativeOnlyProps;

/**
 * The typed value's own props on native (the web takes the `input` element's). React Native has no invalid
 * accessibility state: `invalid` is visual (the frame's ring) and keeps the typed text; say the error in words through
 * `accessibilityHint`.
 */
export type StepperValueNativeProps = StepperValueSharedProps &
	StepperValueNativeOnlyProps & {
		/** The accessible name of the typed value ("Quantity"). */
		accessibilityLabel: string;
		/** Marks the field invalid (the form rejected it). While set, a blur keeps the typed text and does not clamp it. */
		invalid?: boolean;
		ref?: Ref<ComponentRef<typeof RNTextInput>>;
	};

const asTyped = (text: string) => text;
const noRef = { current: null };

// Native: the frame cannot read its value's focus or `aria-invalid` (no `focus-within:` / `has-[…]:`): the value tells it.
type FrameState = { setFocused: (focused: boolean) => void; setInvalid: (invalid: boolean) => void };
const NativeFrameContext = createContext<FrameState | null>(null);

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
	accessibilityLabelledBy,
	className,
	children,
}: StepperNativeProps) => {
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
				// The web moves the keyboard focus off a button disabled at its bound; a touch screen has nothing to move.
				valueRef: noRef,
				set: (n) => onValueChange(clamp(n, min, max)),
				setTyped: onValueChange,
			}}
		>
			<View
				role="group"
				accessibilityLabel={accessibilityLabel}
				accessibilityLabelledBy={accessibilityLabelledBy}
				className={cn(stepperRoot, 'flex-row self-start', className)}
			>
				{children}
			</View>
		</StepperContext>
	);
};

/** `Stepper.Frame`: the Input's frame around value · − · + · unit; its ring follows the value's focus and `invalid`. */
const StepperFrame = ({ className, children }: StepperFrameProps) => {
	const { disabled } = useStepper();
	const [focused, setFocused] = useState(false);
	const [invalid, setInvalid] = useState(false);
	const frame = useMemo(() => ({ setFocused, setInvalid }), []);
	return (
		<FrameContext value>
			<NativeFrameContext value={frame}>
				<View
					className={cn(
						stepperFrame,
						stepperNativeFrameHeight,
						'flex-row',
						focused && stepperNativeFocus,
						invalid && stepperNativeInvalid,
						invalid && focused && stepperNativeInvalidFocus,
						disabled && 'opacity-50',
						className,
					)}
				>
					{children}
				</View>
			</NativeFrameContext>
		</FrameContext>
	);
};

/**
 * `Stepper.Unit`: the unit after the buttons ("Ar", "%"). iOS speaks it inside the value (`accessibilityValue`), so it is
 * hidden there; Android reads the field's own text, so the unit is read next to it.
 */
const StepperUnit = ({ children }: StepperUnitProps) => {
	const { setUnit } = useStepper();
	useEffect(() => {
		setUnit(children);
		return () => setUnit(undefined);
	}, [children, setUnit]);
	return (
		<Text
			accessibilityElementsHidden={Platform.OS === 'ios'}
			importantForAccessibility={Platform.OS === 'ios' ? 'no-hide-descendants' : 'auto'}
			className={stepperUnitText}
		>
			{children}
		</Text>
	);
};

// Tabler's minus / plus drawn with two Views (no svg on native), centred in the 16 px icon slot.
const Glyph = ({ plus }: { plus: boolean }) => (
	<View className="size-4 items-center justify-center">
		<View className={stepperNativeGlyphBar} />
		{plus && <View className={stepperNativeGlyphPost} />}
	</View>
);

// 40 px visible (icon-lg) plus 2 px each side: a 44 px touch target (the web's ::after). In the frame: 28 px, reaching
// 44 px tall.
const touch = { top: 2, bottom: 2, left: 2, right: 2 };
const frameTouch = { top: 8, bottom: 8, left: 2, right: 2 };

const StepperButton = ({ direction, accessibilityLabel, className }: StepperButtonProps & { direction: 1 | -1 }) => {
	const state = useStepper();
	const framed = useContext(FrameContext);
	const { value, min, max, disabled, set, setTyping } = state;
	// An empty field (NaN) has nothing to take from; « + » starts it.
	const off = disabled || (direction === 1 ? value >= max : !(value > min));
	const held = useRef(value);
	const tick = () => {
		const next = stepFrom(held.current, direction, state);
		held.current = next;
		setTyping(undefined);
		set(next);
		return direction === 1 ? next < max : next > min;
	};
	const { start, release, repeated } = useHold(tick, off);
	return (
		<Pressable
			accessibilityRole="button"
			accessibilityLabel={accessibilityLabel}
			accessibilityState={{ disabled: off }}
			disabled={off}
			hitSlop={framed ? frameTouch : touch}
			// A touch starts the 400 ms hold at press-in and steps once in `onPress` unless the hold repeated: a scroll that
			// takes the touch (`onPressOut` without `onPress`) never steps. A screen reader's activation has no press-in.
			onPressIn={() => {
				held.current = value;
				start(false);
			}}
			onPressOut={release}
			onPress={() => {
				if (!repeated()) {
					held.current = value;
					tick();
				}
			}}
			className={cn(
				buttonVariants({ variant: 'outline', size: framed ? 'icon-xs' : 'icon-lg', disabled: off }),
				framed && stepperNativeFrameButton,
				'active:opacity-80',
				className,
			)}
		>
			<Glyph plus={direction === 1} />
		</Pressable>
	);
};

const StepperDecrement = (props: StepperButtonProps) => <StepperButton direction={-1} {...props} />;
const StepperIncrement = (props: StepperButtonProps) => <StepperButton direction={1} {...props} />;

// `tabular-nums` resolves to nothing in react-native-css: the figures' width comes from the style prop.
const tabular = { fontVariant: ['tabular-nums' as const], ...inputNativeText };

/** What VoiceOver reads of an `adjustable`: the range (when finite), the value (when whole) and its text. */
const adjustableValue = ({ min, max, value }: { min: number; max: number; value: number }, text: string) => ({
	min: Number.isFinite(min) ? min : undefined,
	max: Number.isFinite(max) ? max : undefined,
	now: Number.isInteger(value) ? value : undefined,
	text: text || undefined,
});

/** The screen reader's `increment` / `decrement`: steps the value and returns it; `false` for any other action. */
const stepByAction = (action: string, state: Parameters<typeof stepBy>[1]) =>
	action === 'increment' || action === 'decrement' ? stepBy(action === 'increment' ? 1 : -1, state) : false;

/**
 * The typed value. While it has focus it shows what is typed, passed as typed (an emptied field counts as `min`); on
 * blur the value is clamped (and snapped to the grid) and shown as a number again, unless the field is `invalid`: then
 * the typed text stays. A screen reader hears an `adjustable` with its value (and unit) and steps it by swiping.
 */
const StepperValue = ({
	accessibilityLabel,
	invalid,
	inputMode,
	onFocus,
	onBlur,
	className,
	...rest
}: StepperValueNativeProps) => {
	const state = useStepper();
	const framed = useContext(FrameContext);
	const frame = useContext(NativeFrameContext);
	const { value, step, disabled, auto, unit, format, typing } = state;
	const [focused, setFocused] = useState(false);
	useTypingReset(invalid, focused, state);
	const setInvalid = frame?.setInvalid;
	useEffect(() => setInvalid?.(Boolean(invalid)), [invalid, setInvalid]);
	const shown = format(value);
	const spoken = (text: string) => (unit && text ? `${text} ${unit}` : text);
	// iOS: an `adjustable` (swipe up / down steps it, VoiceOver reads the new value). Android maps `adjustable` to a SeekBar
	// and does not announce a value given as text, so the field stays an edit box (its text is read) and each step is
	// announced.
	const ios = Platform.OS === 'ios';
	const focus = (on: boolean) => {
		setFocused(on);
		frame?.setFocused(on);
	};
	// Unframed, the value is a box around the TextInput: the hairline and the focus ring on the box (see `fieldClasses`).
	const [box, field] = framed ? ['', className] : fieldClasses(className);
	const input = (
		<TextInput
			{...rest}
			accessibilityRole={ios ? 'adjustable' : undefined}
			accessibilityLabel={accessibilityLabel}
			accessibilityState={{ disabled }}
			// iOS: the value as shown ("1,5"), with its unit: the web's aria-valuetext.
			accessibilityValue={ios ? adjustableValue(state, spoken(shown)) : undefined}
			accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
			onAccessibilityAction={(event) => {
				const next = !disabled && stepByAction(event.nativeEvent.actionName, state);
				if (next !== false && !ios) {
					AccessibilityInfo.announceForAccessibility(spoken(format(next)));
				}
			}}
			inputMode={inputMode ?? (Number.isInteger(step) && !auto ? 'numeric' : 'decimal')}
			editable={!disabled}
			value={typing ?? shown}
			onChangeText={(text) => typeText(text, state)}
			onFocus={() => {
				focus(true);
				onFocus?.();
			}}
			onBlur={() => {
				focus(false);
				leaveField(invalid, state);
				onBlur?.();
			}}
			style={tabular}
			className={cn(
				framed ? stepperFrameValue : stepperNativeValue,
				'placeholder:text-muted-foreground',
				framed && disabled && 'opacity-50',
				field,
			)}
		/>
	);
	if (framed) {
		return input;
	}
	return (
		<View className={cn(stepperNativeValueBox, focused && inputNativeFocusRing, disabled && 'opacity-50', box)}>
			{input}
		</View>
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
} from './stepper.contract';
