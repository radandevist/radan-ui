import type { ComponentPropsWithRef, ReactNode } from 'react';

/**
 * A box to tick: one yes or no, or « some of them » (`indeterminate`). Controlled (`checked` + `onCheckedChange`) or not
 * (`defaultChecked`). In a native `<form>` it submits `name` (with `value`, « on » by default) when ticked.
 * Alone it needs a name: give `accessibilityLabel`, or put it in a `Checkbox.Field` with a `Checkbox.Label`.
 */
export type CheckboxProps = {
	/** Whether it is ticked, when you keep it in your own state. */
	checked?: boolean;
	/** Whether it starts ticked, when the box keeps its own state. */
	defaultChecked?: boolean;
	/** Called with the new value on every change. */
	onCheckedChange?: (checked: boolean) => void;
	/** « Some of them »: a dash instead of a tick (a header that selects every row while only a few are). */
	indeterminate?: boolean;
	/** Turns it off. It stays visible, dimmed, and cannot be used. */
	disabled?: boolean;
	/** The value stays readable at full strength, but a press changes nothing. */
	readOnly?: boolean;
	/** A native form refuses to submit while it is not ticked. */
	required?: boolean;
	/** The answer is wrong: a red outline, and `aria-invalid` for screen readers. */
	invalid?: boolean;
	/** The name of the field in a native form. */
	name?: string;
	/** What a native form submits when it is ticked. */
	value?: string;
	/** The name of the box ("Select all rows"), when no visible label points at it. */
	accessibilityLabel?: string;
	/** Extra classes, for the layout. */
	className?: string;
};

/** What only the web checkbox takes, on top of the attributes of its `<button>` (`id`, `ref`, `form`, `onBlur`, `aria-describedby`, `data-*`…). @platform web */
export type CheckboxWebOnlyProps = Omit<
	ComponentPropsWithRef<'button'>,
	keyof CheckboxProps | 'children' | 'defaultValue' | 'type'
>;

/**
 * A row for a checkbox with its text: the box on the left, `Checkbox.Label` and `Checkbox.Description` on the right.
 * It links them for a screen reader, and passes `disabled`, `invalid` and `name` to the box inside.
 */
export type CheckboxFieldProps = {
	/** Turns the box and its text off. */
	disabled?: boolean;
	/** The answer is wrong: the box gets the red outline. */
	invalid?: boolean;
	/** The name of the field in a native form. */
	name?: string;
	/** Extra classes, for the layout. */
	className?: string;
	/** `Checkbox`, `Checkbox.Label`, then an optional `Checkbox.Description`. */
	children: ReactNode;
};

/** The text that names the box. A press on it ticks the box. */
export type CheckboxLabelProps = {
	/** Extra classes. */
	className?: string;
	/** The text. */
	children: ReactNode;
};

/** A line under the label that says more. A screen reader reads it with the box. */
export type CheckboxDescriptionProps = {
	/** Extra classes. */
	className?: string;
	/** The text. */
	children: ReactNode;
};

/** The grey placeholder of a checkbox while it loads. */
export type CheckboxSkeletonProps = {
	/** Extra classes. */
	className?: string;
};
