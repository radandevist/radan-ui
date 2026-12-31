import { Checkbox as Base } from '@base-ui/react/checkbox';

import { cn } from '../../lib/cn';
import { useNativeControl } from '../../lib/native-form';
import type { CheckboxProps, CheckboxWebOnlyProps } from './checkbox.contract';
import { CheckboxDescription, CheckboxField, CheckboxLabel } from './checkbox.parts.web';
import { CheckboxSkeleton } from './checkbox.skeleton.web';
import { checkbox, checkboxFieldBox, checkboxMark, checkboxTouch } from './checkbox.variants';

const Mark = ({ dash }: { dash: boolean }) => (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={3}
		strokeLinecap="round"
		strokeLinejoin="round"
		aria-hidden
		className={checkboxMark}
	>
		<path d={dash ? 'M6 12h12' : 'M5 12.5l4.5 4.5L19 7.5'} />
	</svg>
);

/**
 * The box. A 44 px touch target on a touch screen (an invisible band around it, so the layout does not move).
 * It holds no state of its own beyond Base UI's: a list of rows renders each box once, and a press re-renders only that box.
 */
type BaseProps = Omit<Base.Root.Props, 'ref'>;

const CheckboxRoot = ({
	checked,
	defaultChecked,
	onCheckedChange,
	disabled,
	indeterminate,
	invalid,
	accessibilityLabel,
	className,
	...rest
}: CheckboxProps & CheckboxWebOnlyProps) => {
	const control = useNativeControl({ checked, defaultChecked, onChange: onCheckedChange });
	return (
		<Base.Root
			data-slot="checkbox"
			aria-label={accessibilityLabel}
			aria-invalid={invalid || undefined}
			// SAFETY: Base UI types its root as a span, but `nativeButton` + `render` make it the `<button>` that `rest` is typed for.
			{...(rest as BaseProps)}
			inputRef={control.inputRef}
			checked={control.checked}
			disabled={disabled}
			nativeButton
			render={<button type="button" />}
			indeterminate={indeterminate}
			onCheckedChange={control.onCheckedChange}
			className={cn(
				checkbox,
				// `relative` holds the touch band, at zero specificity: any position class of the caller (`absolute`, `sr-only`, `fixed`…) wins.
				'cursor-pointer outline-none transition-shadow motion-reduce:transition-none [:where(&)]:relative after:absolute after:content-[""]',
				checkboxTouch,
				'focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-solid forced-colors:focus-visible:outline-[Highlight]',
				'forced-colors:border-[ButtonText] forced-colors:data-checked:border-[Highlight] forced-colors:data-checked:bg-[Highlight] forced-colors:data-checked:text-[HighlightText] forced-colors:data-indeterminate:bg-[Highlight] forced-colors:data-indeterminate:text-[HighlightText]',
				'aria-invalid:data-checked:border-destructive data-invalid:data-checked:border-destructive',
				'aria-invalid:border-field-invalid aria-invalid:ring-2 aria-invalid:ring-field-invalid-ring data-invalid:border-field-invalid data-invalid:ring-2 data-invalid:ring-field-invalid-ring',
				'aria-invalid:focus-visible:border-destructive aria-invalid:focus-visible:ring-destructive data-invalid:focus-visible:border-destructive data-invalid:focus-visible:ring-destructive',
				'disabled:cursor-not-allowed disabled:opacity-50 data-disabled:cursor-not-allowed data-disabled:opacity-50 data-readonly:cursor-default',
				checkboxFieldBox,
				className,
			)}
		>
			<Base.Indicator data-slot="checkbox-indicator" className="grid place-content-center text-current">
				<Mark dash={indeterminate === true} />
			</Base.Indicator>
		</Base.Root>
	);
};

/** `Checkbox` is the box; `.Field` the row that links it to `.Label` and `.Description`; `.Skeleton` its placeholder. */
export const Checkbox = Object.assign(CheckboxRoot, {
	Field: CheckboxField,
	Label: CheckboxLabel,
	Description: CheckboxDescription,
	Skeleton: CheckboxSkeleton,
});

export type {
	CheckboxDescriptionProps,
	CheckboxFieldProps,
	CheckboxLabelProps,
	CheckboxProps,
	CheckboxSkeletonProps,
	CheckboxWebOnlyProps,
} from './checkbox.contract';
