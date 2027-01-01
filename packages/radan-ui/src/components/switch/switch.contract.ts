import type { ComponentPropsWithRef, ReactNode } from 'react';

/**
 * An on / off switch: a setting that takes effect now (« Notifications on »). Controlled (`checked` +
 * `onCheckedChange`) or not (`defaultChecked`). In a native `<form>` it submits `name` (with `value`, « on » by
 * default) when it is on. Alone it needs a name: give `accessibilityLabel`, or put it in a `Switch.Field` with a `Switch.Label`.
 */
export type SwitchProps = {
	/** Whether it is on, when you keep it in your own state. */
	checked?: boolean;
	/** Whether it starts on, when the switch keeps its own state. */
	defaultChecked?: boolean;
	/** Called with the new value on every change. */
	onCheckedChange?: (checked: boolean) => void;
	/**
	 * The track's size: `sm` is for a switch that sits in a line of text or a table row.
	 * @default 'default'
	 */
	size?: 'default' | 'sm';
	/** Turns it off. It stays visible, dimmed, and cannot be used. */
	disabled?: boolean;
	/** The position stays readable at full strength, but a press changes nothing. */
	readOnly?: boolean;
	/** A native form refuses to submit while it is not on. */
	required?: boolean;
	/** The answer is wrong: a red outline, and `aria-invalid` for screen readers. */
	invalid?: boolean;
	/** The name of the field in a native form. */
	name?: string;
	/** What a native form submits when it is on. */
	value?: string;
	/** The name of the switch ("Notifications"), when no visible label points at it. */
	accessibilityLabel?: string;
	/** Extra classes, for the layout. */
	className?: string;
};

/** What only the web switch takes, on top of the attributes of its `<button>` (`id`, `ref`, `form`, `onBlur`, `title`, `aria-describedby`, `data-*`…). @platform web */
export type SwitchWebOnlyProps = Omit<
	ComponentPropsWithRef<'button'>,
	keyof SwitchProps | 'children' | 'defaultValue' | 'type'
>;

/**
 * A row for a switch with its text: label and description on the left, the switch on the right. It links them for a
 * screen reader, and passes `disabled`, `invalid` and `name` to the switch inside.
 */
export type SwitchFieldProps = {
	/** Turns the switch and its text off. */
	disabled?: boolean;
	/** The answer is wrong: the switch gets the red outline. */
	invalid?: boolean;
	/** The name of the field in a native form. */
	name?: string;
	/** Extra classes, for the layout. */
	className?: string;
	/** `Switch.Label`, an optional `Switch.Description`, then `Switch`. */
	children: ReactNode;
};

/** The text that names the switch. A press on it flips the switch. */
export type SwitchLabelProps = {
	/** Extra classes. */
	className?: string;
	/** The text. */
	children: ReactNode;
};

/** A line under the label that says more. A screen reader reads it with the switch. */
export type SwitchDescriptionProps = {
	/** Extra classes. */
	className?: string;
	/** The text. */
	children: ReactNode;
};

/** The grey placeholder of a switch while it loads. */
export type SwitchSkeletonProps = {
	/** The same size as the switch it stands for.
	 * @default 'default'
	 */
	size?: 'default' | 'sm';
	/** Extra classes. */
	className?: string;
};
