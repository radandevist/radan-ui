import { cn } from '../../lib/cn';
import type { ChipRemoveProps } from './chip.contract';
import { chipRemove } from './chip.variants';

export const ChipRemove = ({ className, children }: ChipRemoveProps) => (
	<span aria-hidden className={cn('flex', className)}>
		{children ?? (
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth={2}
				strokeLinecap="round"
				className={chipRemove}
			>
				<path d="M6 6l12 12M18 6L6 18" />
			</svg>
		)}
	</span>
);
