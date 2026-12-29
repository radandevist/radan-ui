import { cn } from '../../lib/cn';
import type { ChipLabelProps } from './chip.contract';
import { chipLabel } from './chip.variants';

export const ChipLabel = ({ className, children }: ChipLabelProps) => (
	<span className={cn(chipLabel, className)}>{children}</span>
);
