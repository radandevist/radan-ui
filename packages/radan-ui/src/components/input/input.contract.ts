import type { ComponentPropsWithRef } from 'react';

export type InputType = 'text' | 'email' | 'password' | 'search' | 'tel' | 'url' | 'number' | 'date';

/** The field's props on both platforms. Controlled (`value` + `onValueChange`) or not (`defaultValue`). */
export type InputFieldProps = {
	/**
	 * What the person types. It also picks the phone keyboard.
	 * @default 'text'
	 */
	type?: InputType;
	/** The text, when you keep it in your own state. */
	value?: string;
	/** The first text, when the field keeps its own state. */
	defaultValue?: string;
	/** Called with the new text, not with the event. */
	onValueChange?: (value: string) => void;
	/** A hint inside the empty field. It does not replace a label. */
	placeholder?: string;
	/**
	 * Turns it off. It stays visible but cannot be used.
	 * @default false
	 */
	disabled?: boolean;
	/**
	 * Marks the value as wrong with a red border. On the web it is also announced. On native it is visual only: say the
	 * error through `accessibilityHint` or the label.
	 * @default false
	 */
	invalid?: boolean;
	/** Lets the browser or the phone fill the field. */
	autoComplete?: string;
	/** Forces a phone keyboard without changing the type. */
	inputMode?: 'none' | 'text' | 'tel' | 'url' | 'email' | 'numeric' | 'decimal' | 'search';
	/** Extra classes, for the layout and the width. */
	className?: string;
	/** The name of the field, when no visible label points at it. */
	accessibilityLabel?: string;
};

/** The public API of the single-line field (web): the field's props plus the `input` element's. */
export type InputProps = InputFieldProps & {
	/** The name of the field in a form. */
	name?: string;
	/** Lets a `<label htmlFor>` point at the field. */
	id?: string;
} & Omit<
		ComponentPropsWithRef<'input'>,
		'type' | 'value' | 'defaultValue' | 'onChange' | 'className' | 'inputMode' | 'autoComplete' | 'name' | 'id'
	>;

/** The focus callbacks. A function without a parameter works on both platforms; on the web it also gets the focus event. */
export type InputFocusProps = {
	/** Called when the field gets the focus. */
	onFocus?: () => void;
	/** Called when the field loses the focus. */
	onBlur?: () => void;
};

/**
 * What only the native field takes (the web one takes the `input` element's props).
 * @platform native
 */
export type InputNativeOnlyProps = {
	/** The id a visible label `Text` points at (the web `<label htmlFor>`), with `accessibilityLabelledBy` on the field. */
	nativeID?: string;
	/** The `nativeID` of a visible label `Text`, read as the name of the field (Android; iOS needs `accessibilityLabel`). */
	accessibilityLabelledBy?: string;
	/** What the screen reader says after the name. `invalid` is visual only on native: give the error in words here. */
	accessibilityHint?: string;
	/** The id tests use to find the field. */
	testID?: string;
};

/** The grey placeholder of an input while it loads. */
export type InputSkeletonProps = {
	/** Extra classes, for the layout and the width. */
	className?: string;
};
