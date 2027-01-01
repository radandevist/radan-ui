import { Children, isValidElement, type ReactNode } from 'react';

import { cn } from '../../lib/cn';
import type { BadgeProps, BadgeWebOnlyProps } from './badge.contract';
import { BadgeDot, BadgeIcon, BadgeLabel } from './badge.parts.web';
import { BadgeSkeleton } from './badge.skeleton.web';
import { badge, badgeTone } from './badge.variants';

const isPart = (child: ReactNode) =>
	isValidElement(child) && (child.type === BadgeIcon || child.type === BadgeDot || child.type === BadgeLabel);

/**
 * A status pill. Everything that is not a `Badge.Icon`, a `Badge.Dot` or a `Badge.Label` (text, numbers, elements) is
 * joined into ONE label, at the place of the first of them: cut with an ellipsis when too long, and for plain text its
 * whole value in the `title`.
 */
const BadgeRoot = ({ tone = 'neutral', className, children, ...rest }: BadgeProps & BadgeWebOnlyProps) => {
	const all = Children.toArray(children);
	const text = all.filter((child) => !isPart(child));
	// Spaces between parts (`<Badge.Dot /> <Badge.Label>`) are no text: no empty label.
	const blank = text.every((child) => !isValidElement(child) && String(child).trim() === '');
	const at = blank ? -1 : all.findIndex((child) => !isPart(child));
	return (
		<span data-slot="badge" data-tone={tone} {...rest} className={cn(badge, badgeTone[tone], className)}>
			{all.map((child, index) => {
				if (index === at) {
					return (
						<BadgeLabel key="label" title={text.some(isValidElement) ? undefined : text.join('')}>
							{text}
						</BadgeLabel>
					);
				}
				return isPart(child) ? child : null;
			})}
		</span>
	);
};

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
