import { cn } from '../../lib/cn';
import type { ChipProps, ChipWebOnlyProps } from './chip.contract';
import { ChipLabel } from './chip.label.web';
import { ChipRemove } from './chip.remove.web';
import { chip, chipPressed, chipToggle } from './chip.variants';

/**
 * A pill that is one button. `pressed` makes it a toggle (`aria-pressed`). Compose `Chip.Label` and `Chip.Remove` for a
 * choice that can be taken back, or give plain text for a counter.
 */
const ChipRoot = ({
	onPress,
	pressed,
	accessibilityLabel,
	className,
	children,
	onClick,
	...rest
}: ChipProps & ChipWebOnlyProps) => (
	<button
		type="button"
		data-slot="chip"
		aria-label={accessibilityLabel}
		aria-pressed={pressed}
		{...rest}
		onClick={(event) => {
			onClick?.(event);
			onPress?.();
		}}
		className={cn(
			chip,
			'cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring',
			pressed === undefined ? 'hover:bg-primary/25' : cn(chipToggle, 'hover:bg-muted'),
			pressed && cn(chipPressed, 'hover:bg-foreground/90'),
			className,
		)}
	>
		{children}
	</button>
);

/** `Chip` is the button; `.Label` its cut text; `.Remove` the cross that says a press takes it back. */
export const Chip = Object.assign(ChipRoot, { Label: ChipLabel, Remove: ChipRemove });

export type { ChipLabelProps, ChipProps, ChipRemoveProps, ChipWebOnlyProps } from './chip.contract';
