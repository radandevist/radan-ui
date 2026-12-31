import { Switch as Base } from '@base-ui/react/switch';

import { cn } from '../../lib/cn';
import type { SwitchProps, SwitchWebOnlyProps } from './switch.contract';
import { SwitchDescription, SwitchField, SwitchLabel } from './switch.parts.web';
import { SwitchSkeleton } from './switch.skeleton.web';
import { switchFieldBox, switchSize, switchThumb, switchTrack } from './switch.variants';

/**
 * The switch: an element with `role="switch"`. A 44 px touch target on a touch screen (an invisible band around the track,
 * so the layout does not move). The thumb is part of it: there is nothing to compose inside.
 */
const SwitchRoot = ({
	onCheckedChange,
	size = 'default',
	invalid,
	accessibilityLabel,
	className,
	...rest
}: SwitchProps & SwitchWebOnlyProps) => (
	<Base.Root
		data-slot="switch"
		aria-label={accessibilityLabel}
		aria-invalid={invalid || undefined}
		{...rest}
		onCheckedChange={onCheckedChange && ((checked) => onCheckedChange(checked))}
		className={cn(
			switchTrack,
			switchSize[size].track,
			'relative cursor-pointer outline-hidden transition-colors after:absolute after:content-[""]',
			switchSize[size].touch,
			'focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-ring',
			'aria-invalid:border-field-invalid aria-invalid:ring-2 aria-invalid:ring-field-invalid-ring data-invalid:border-field-invalid data-invalid:ring-2 data-invalid:ring-field-invalid-ring',
			'aria-invalid:focus-visible:border-destructive aria-invalid:focus-visible:ring-destructive data-invalid:focus-visible:border-destructive data-invalid:focus-visible:ring-destructive',
			'data-disabled:cursor-not-allowed data-disabled:opacity-50 data-readonly:cursor-default',
			switchFieldBox,
			className,
		)}
	>
		<Base.Thumb data-slot="switch-thumb" className={cn(switchThumb, switchSize[size].thumb, 'transition-transform')} />
	</Base.Root>
);

/** `Switch` is the switch; `.Field` the row that links it to `.Label` and `.Description`; `.Skeleton` its placeholder. */
export const Switch = Object.assign(SwitchRoot, {
	Field: SwitchField,
	Label: SwitchLabel,
	Description: SwitchDescription,
	Skeleton: SwitchSkeleton,
});

export type {
	SwitchDescriptionProps,
	SwitchFieldProps,
	SwitchLabelProps,
	SwitchProps,
	SwitchSkeletonProps,
	SwitchWebOnlyProps,
} from './switch.contract';
