import { Field } from '@base-ui/react/field';

import { cn } from '../../lib/cn';
import type { SwitchDescriptionProps, SwitchFieldProps, SwitchLabelProps } from './switch.contract';
import { switchDescription, switchField, switchLabel } from './switch.variants';

/** `Switch.Field`: the row; Base UI's field links the label, the description and the switch. */
export const SwitchField = ({ disabled, invalid, name, className, children }: SwitchFieldProps) => (
	<Field.Root
		disabled={disabled}
		invalid={invalid}
		name={name}
		data-slot="switch-field"
		className={cn(switchField, className)}
	>
		{children}
	</Field.Root>
);

/** `Switch.Label`: a real `<label>` of the switch. */
export const SwitchLabel = ({ className, children }: SwitchLabelProps) => (
	<Field.Label className={cn(switchLabel, 'data-disabled:opacity-50 in-[fieldset:disabled]:opacity-50', className)}>
		{children}
	</Field.Label>
);

/** `Switch.Description`: the switch's `aria-describedby`. */
export const SwitchDescription = ({ className, children }: SwitchDescriptionProps) => (
	<Field.Description
		className={cn(switchDescription, 'data-disabled:opacity-50 in-[fieldset:disabled]:opacity-50', className)}
	>
		{children}
	</Field.Description>
);
