import type { ComponentProps, ComponentRef, Ref } from 'react';
import type { TextInput as RNTextInput } from 'react-native';

import { cn } from '../../lib/cn';
import { stateRing, TextInput } from '../../lib/text-input.native';
import type { InputFieldProps, InputType } from './input.contract';
import { InputSkeleton } from './input.skeleton.native';
import { inputField, inputNativeText } from './input.variants';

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
// has focus and `placeholder:` as placeholderTextColor; invalid and disabled are props, so their classes are chosen here.
// The 3 px state ring is an outline, there from the first render (transparent), only its colour changing: on Android a
// boxShadow change replaces the TextInput's background drawable, which puts the EditText theme padding back over ours
// (issue #150; see `stateRing` in lib/text-input.native.tsx). Border, fill and outline colours change in place.
const focusRing = cn(stateRing, 'focus:border-ring focus:bg-background focus:outline-ring/30');
const invalidRing =
	'border-field-invalid outline-field-invalid-ring focus:border-destructive focus:outline-destructive';

const InputRoot = ({
	type = 'text',
	onValueChange,
	invalid,
	disabled,
	inputMode,
	className,
	...rest
}: InputNativeProps) => (
	<TextInput
		{...keyboard(type)}
		{...(inputMode && { inputMode })}
		{...rest}
		editable={!disabled}
		accessibilityState={{ disabled: Boolean(disabled) }}
		onChangeText={onValueChange}
		style={inputNativeText}
		className={cn(
			inputField,
			'placeholder:text-muted-foreground',
			focusRing,
			invalid && invalidRing,
			disabled && 'opacity-50',
			className,
		)}
	/>
);

/** `Input.Skeleton`: the field's silhouette, one hidden bone. */
export const Input = Object.assign(InputRoot, { Skeleton: InputSkeleton });

export type { InputFieldProps, InputSkeletonProps, InputType } from './input.contract';
