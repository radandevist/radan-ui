import { Children, isValidElement } from 'react';

import { cn } from '../../lib/cn';
import type { BadgeProps, BadgeWebOnlyProps } from './badge.contract';
import { BadgeDot, BadgeIcon, BadgeLabel } from './badge.parts.web';
import { BadgeSkeleton } from './badge.skeleton.web';
import { badge, badgeTone } from './badge.variants';

/**
 * A status pill. Text given straight to it (a string or a number) is wrapped in `Badge.Label` for you: cut with an
 * ellipsis when too long, its full text in the `title`. Give `Badge.Label` yourself to style it.
 */
const BadgeRoot = ({ tone = 'neutral', className, children, ...rest }: BadgeProps & BadgeWebOnlyProps) => (
	<span data-slot="badge" data-tone={tone} {...rest} className={cn(badge, badgeTone[tone], className)}>
		{Children.toArray(children).map((child) =>
			isValidElement(child) ? (
				child
			) : (
				<BadgeLabel key={String(child)} title={String(child)}>
					{child}
				</BadgeLabel>
			),
		)}
	</span>
);

/** `Badge` is the pill; `.Icon` and `.Dot` come before the text; `.Label` is the cut text; `.Skeleton` the placeholder. */
export const Badge = Object.assign(BadgeRoot, {
	Label: BadgeLabel,
	Icon: BadgeIcon,
	Dot: BadgeDot,
	Skeleton: BadgeSkeleton,
});

export type {
	BadgeDotProps,
	BadgeIconProps,
	BadgeLabelProps,
	BadgeProps,
	BadgeSkeletonProps,
	BadgeTone,
	BadgeWebOnlyProps,
} from './badge.contract';
