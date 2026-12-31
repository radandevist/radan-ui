import { Field } from '@base-ui/react/field';

import { cn } from '../../lib/cn';
import type { CheckboxDescriptionProps, CheckboxFieldProps, CheckboxLabelProps } from './checkbox.contract';
import { checkboxDescription, checkboxField, checkboxLabel } from './checkbox.variants';

/** `Checkbox.Field`: the row; Base UI's field links the label, the description and the box. */
export const CheckboxField = ({ disabled, invalid, name, className, children }: CheckboxFieldProps) => (
	<Field.Root
		disabled={disabled}
		invalid={invalid}
		name={name}
		data-slot="checkbox-field"
		className={cn(checkboxField, className)}
	>
		{children}
	</Field.Root>
);

/** `Checkbox.Label`: a real `<label>` of the box. */
export const CheckboxLabel = ({ className, children }: CheckboxLabelProps) => (
	<Field.Label className={cn(checkboxLabel, 'data-disabled:opacity-50 in-[fieldset:disabled]:opacity-50', className)}>
		{children}
	</Field.Label>
);

/** `Checkbox.Description`: the box's `aria-describedby`. */
export const CheckboxDescription = ({ className, children }: CheckboxDescriptionProps) => (
	<Field.Description
		className={cn(checkboxDescription, 'data-disabled:opacity-50 in-[fieldset:disabled]:opacity-50', className)}
	>
		{children}
	</Field.Description>
);
