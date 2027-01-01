import { cn } from '../../lib/cn';
import type { BadgeDotProps, BadgeIconProps, BadgeLabelProps } from './badge.contract';
import { badgeDot, badgeIcon, badgeLabel } from './badge.variants';

/** `Badge.Label`: the text, one line, cut with an ellipsis. */
export const BadgeLabel = ({ title, className, children }: BadgeLabelProps) => (
	<span title={title} className={cn(badgeLabel, className)}>
		{children}
	</span>
);

/** `Badge.Icon`: a 12 px glyph before the text. */
export const BadgeIcon = ({ className, children }: BadgeIconProps) => (
	<span aria-hidden data-slot="badge-icon" className={cn(badgeIcon, className)}>
		{children}
	</span>
);

/** `Badge.Dot`: a round dot before the text. */
export const BadgeDot = ({ className }: BadgeDotProps) => <span aria-hidden className={cn(badgeDot, className)} />;
