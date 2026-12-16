import type { ComponentPropsWithRef } from 'react';

export type InputType = 'text' | 'email' | 'password' | 'search' | 'tel' | 'url' | 'number' | 'date';

/** The field's props on both platforms. Controlled (`value` + `onValueChange`) or not (`defaultValue`). */
export type InputFieldProps = {
	type?: InputType;
	value?: string;
	defaultValue?: string;
	/** Called with the new text, not the event. */
	onValueChange?: (value: string) => void;
	placeholder?: string;
	disabled?: boolean;
	/**
	 * Marks the value wrong: destructive border and ring. Web: also `aria-invalid`, so it is announced. Native: visual
	 * only (React Native has no invalid accessibility state): the app gives the error through `accessibilityHint` or the label.
	 */
	invalid?: boolean;
	autoComplete?: string;
	inputMode?: 'none' | 'text' | 'tel' | 'url' | 'email' | 'numeric' | 'decimal' | 'search';
	/** The field itself (layout, width). */
	className?: string;
	/** The accessible name, when no `<label>` points at it. */
	accessibilityLabel?: string;
};

/** The public API of the single-line field (web): the field's props plus the `input` element's. */
export type InputProps = Omit<
	ComponentPropsWithRef<'input'>,
	'type' | 'value' | 'defaultValue' | 'onChange' | 'className' | 'inputMode' | 'autoComplete'
> &
	InputFieldProps & {
		name?: string;
		id?: string;
	};

export type InputSkeletonProps = { className?: string };
