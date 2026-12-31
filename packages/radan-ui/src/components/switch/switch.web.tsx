import { Switch as Base } from '@base-ui/react/switch';

import { cn } from '../../lib/cn';
import { useNativeControl } from '../../lib/native-form';
import type { SwitchProps, SwitchWebOnlyProps } from './switch.contract';
import { SwitchDescription, SwitchField, SwitchLabel } from './switch.parts.web';
import { SwitchSkeleton } from './switch.skeleton.web';
import { switchFieldBox, switchSize, switchTouchInLabel, switchThumb, switchTrack } from './switch.variants';

/**
 * The switch: an element with `role="switch"`. A 44 px touch target on a touch screen (an invisible band around the track,
 * so the layout does not move). The thumb is part of it: there is nothing to compose inside.
 */
type BaseProps = Omit<Base.Root.Props, 'ref'>;

const SwitchRoot = ({
	checked,
	defaultChecked,
	onCheckedChange,
	disabled,
	size = 'default',
	invalid,
	accessibilityLabel,
	className,
	...rest
}: SwitchProps & SwitchWebOnlyProps) => {
	const control = useNativeControl({ checked, defaultChecked, onChange: onCheckedChange });
	return (
		<Base.Root
			data-slot="switch"
			aria-label={accessibilityLabel}
			aria-invalid={invalid || undefined}
			// SAFETY: Base UI types its root as a span, but `nativeButton` + `render` make it the `<button>` that `rest` is typed for.
			{...(rest as BaseProps)}
			inputRef={control.inputRef}
			checked={control.checked}
			disabled={disabled}
			nativeButton
			render={<button type="button" />}
			onCheckedChange={control.onCheckedChange}
			className={cn(
				switchTrack,
				switchSize[size].track,
				// `relative` holds the touch band, at zero specificity: any position class of the caller (`absolute`, `sr-only`, `fixed`…) wins.
				'cursor-pointer outline-none transition-colors motion-reduce:transition-none [:where(&)]:relative after:absolute after:content-[""]',
				switchSize[size].touch,
				switchTouchInLabel,
				'focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-solid forced-colors:focus-visible:outline-[Highlight]',
				'forced-colors:border-[ButtonText] forced-colors:bg-[Canvas] forced-colors:data-checked:border-[Highlight] forced-colors:data-checked:bg-[Highlight]',
				'aria-invalid:data-checked:border-destructive data-invalid:data-checked:border-destructive',
				'aria-invalid:border-field-invalid aria-invalid:ring-2 aria-invalid:ring-field-invalid-ring data-invalid:border-field-invalid data-invalid:ring-2 data-invalid:ring-field-invalid-ring',
				'aria-invalid:focus-visible:border-destructive aria-invalid:focus-visible:ring-destructive data-invalid:focus-visible:border-destructive data-invalid:focus-visible:ring-destructive',
				'disabled:cursor-not-allowed disabled:opacity-50 data-disabled:cursor-not-allowed data-disabled:opacity-50 data-readonly:cursor-default',
				switchFieldBox,
				className,
			)}
		>
			<Base.Thumb
				data-slot="switch-thumb"
				className={cn(switchThumb, switchSize[size].thumb, 'transition-transform motion-reduce:transition-none')}
			/>
		</Base.Root>
	);
};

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
