import { useState, type ComponentProps, type ComponentRef, type Ref } from 'react';
import { View, type TextInput as RNTextInput } from 'react-native';

import { cn } from '../../lib/cn';
import { fieldClasses, TextInput } from '../../lib/text-input.native';
import type { InputFieldProps, InputType } from './input.contract';
import { InputSkeleton } from './input.skeleton.native';
import {
	inputNativeBox,
	inputNativeField,
	inputNativeFocusRing,
	inputNativeInvalidFocusRing,
	inputNativeInvalidRing,
	inputNativeText,
} from './input.variants';

type TextInputProps = ComponentProps<typeof TextInput>;

/**
 * The native field: the shared field props, plus what only React Native has. `nativeID` + `accessibilityLabelledBy`
 * tie it to a visible label Text (the web `<label htmlFor>`; Android reads it, iOS needs `accessibilityLabel`).
 */
export type InputNativeProps = Omit<InputFieldProps, 'autoComplete'> & {
	autoComplete?: TextInputProps['autoComplete'];
	nativeID?: string;
	accessibilityLabelledBy?: string;
	/**
	 * What the screen reader says after the name. React Native has no invalid accessibility state, so `invalid` is
	 * visual only here: give the error in words through this hint (or in the label).
	 */
	accessibilityHint?: string;
	onFocus?: () => void;
	onBlur?: () => void;
	testID?: string;
	ref?: Ref<ComponentRef<typeof RNTextInput>>;
};

/** The web `type` as React Native keyboard and text options; `date` has no picker in TextInput (a plain text field). */
const keyboard = (type: InputType): Partial<TextInputProps> => {
	switch (type) {
		case 'email':
			return { inputMode: 'email', autoCapitalize: 'none', autoCorrect: false };
		case 'password':
			return { secureTextEntry: true, autoCapitalize: 'none', autoCorrect: false };
		case 'url':
			return { inputMode: 'url', autoCapitalize: 'none', autoCorrect: false };
		case 'tel':
			return { inputMode: 'tel' };
		case 'number':
			return { inputMode: 'decimal' };
		case 'search':
			return { inputMode: 'search', enterKeyHint: 'search' };
		default:
			return {};
	}
};

// Platform states (web: focus-visible:, aria-invalid:, disabled:): react-native-css applies `focus:` while the field
// has focus and `placeholder:` as placeholderTextColor; the rings sit on the box around it (see `fieldClasses`), which
// follows the focus through state; invalid and disabled are props, so their classes are chosen here.
const InputRoot = ({
	type = 'text',
	onValueChange,
	invalid,
	disabled,
	inputMode,
	className,
	onFocus,
	onBlur,
	...rest
}: InputNativeProps) => {
	const [focused, setFocused] = useState(false);
	const [box, field] = fieldClasses(className);
	return (
		<View
			className={cn(
				inputNativeBox,
				focused && inputNativeFocusRing,
				invalid && inputNativeInvalidRing,
				invalid && focused && inputNativeInvalidFocusRing,
				disabled && 'opacity-50',
				box,
			)}
		>
			<TextInput
				{...keyboard(type)}
				{...(inputMode && { inputMode })}
				{...rest}
				editable={!disabled}
				accessibilityState={{ disabled: Boolean(disabled) }}
				onChangeText={onValueChange}
				onFocus={() => {
					setFocused(true);
					onFocus?.();
				}}
				onBlur={() => {
					setFocused(false);
					onBlur?.();
				}}
				style={inputNativeText}
				className={cn(
					inputNativeField,
					'placeholder:text-muted-foreground focus:border-ring focus:bg-background',
					invalid && 'border-field-invalid focus:border-destructive',
					field,
				)}
			/>
		</View>
	);
};

/** `Input.Skeleton`: the field's silhouette, one hidden bone. */
export const Input = Object.assign(InputRoot, { Skeleton: InputSkeleton });

export type { InputFieldProps, InputSkeletonProps, InputType } from './input.contract';
