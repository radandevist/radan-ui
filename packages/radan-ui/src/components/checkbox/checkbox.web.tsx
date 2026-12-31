import { Checkbox as Base } from '@base-ui/react/checkbox';

import { cn } from '../../lib/cn';
import type { CheckboxProps, CheckboxWebOnlyProps } from './checkbox.contract';
import { CheckboxDescription, CheckboxField, CheckboxLabel } from './checkbox.parts.web';
import { CheckboxSkeleton } from './checkbox.skeleton.web';
import { checkbox, checkboxFieldBox, checkboxMark } from './checkbox.variants';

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
const CheckboxRoot = ({
	onCheckedChange,
	indeterminate,
	invalid,
	accessibilityLabel,
	className,
	...rest
}: CheckboxProps & CheckboxWebOnlyProps) => (
	<Base.Root
		data-slot="checkbox"
		aria-label={accessibilityLabel}
		aria-invalid={invalid || undefined}
		{...rest}
		indeterminate={indeterminate}
		onCheckedChange={onCheckedChange && ((checked) => onCheckedChange(checked))}
		className={cn(
			checkbox,
			'relative cursor-pointer outline-hidden transition-shadow after:absolute after:content-[""] pointer-coarse:after:-inset-3.5',
			'focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-ring',
			'aria-invalid:border-field-invalid aria-invalid:ring-2 aria-invalid:ring-field-invalid-ring data-invalid:border-field-invalid data-invalid:ring-2 data-invalid:ring-field-invalid-ring',
			'aria-invalid:focus-visible:border-destructive aria-invalid:focus-visible:ring-destructive data-invalid:focus-visible:border-destructive data-invalid:focus-visible:ring-destructive',
			'data-disabled:cursor-not-allowed data-disabled:opacity-50 data-readonly:cursor-default',
			checkboxFieldBox,
			className,
		)}
	>
		<Base.Indicator data-slot="checkbox-indicator" className="grid place-content-center text-current">
			<Mark dash={indeterminate === true} />
		</Base.Indicator>
	</Base.Root>
);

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
