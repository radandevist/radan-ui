/* oxlint-disable react-doctor/no-multi-component-file -- compound component: its parts live beside the root (docs/rules/composition.md) */
import { useRender } from '@base-ui/react/use-render';

import { cn } from '../../lib/cn';
import type {
	CardLabelProps,
	CardLabelWebOnlyProps,
	CardPartProps,
	CardProps,
	CardTitleProps,
	CardTitleWebOnlyProps,
} from './card.contract';
import {
	CardBodySkeleton,
	CardDescriptionSkeleton,
	CardFooterSkeleton,
	CardHeaderSkeleton,
	CardHeadingSkeleton,
	CardIconSkeleton,
	CardLabelSkeleton,
	CardSkeleton,
	CardTitleSkeleton,
} from './card.skeleton.web';
import {
	card,
	cardBody,
	cardDescription,
	cardFooter,
	cardHeader,
	cardHeading,
	cardIcon,
	cardLabel,
	cardTitle,
} from './card.variants';

const CardRoot = ({ className, children }: CardProps) => <div className={cn(card, className)}>{children}</div>;
const CardHeader = ({ className, children }: CardPartProps) => (
	<div className={cn(cardHeader, className)}>{children}</div>
);
const CardHeading = ({ className, children }: CardPartProps) => (
	<div className={cn(cardHeading, 'text-muted-foreground', className)}>{children}</div>
);
// The svg inside fills the 14 px slot.
const CardIcon = ({ className, children }: CardPartProps) => (
	<span className={cn(cardIcon, 'flex [&_svg]:size-full', className)}>{children}</span>
);
/** A `span`; `render={<h2 />}` makes it a real heading with the same look (Base UI's `render`, as on `Button`). */
export type CardLabelWebProps = CardLabelProps &
	Omit<CardLabelWebOnlyProps, 'render'> & {
		/** Replaces the element: `render={<h2 />}` keeps the look and changes the tag, or a function gets the props. */
		render?: useRender.ComponentProps<'span'>['render'];
	};
const CardLabel = ({ className, children, render }: CardLabelWebProps) =>
	useRender({ defaultTagName: 'span', render, props: { className: cn(cardLabel, 'truncate', className), children } });
const CardBody = ({ className, children }: CardPartProps) => <div className={cn(cardBody, className)}>{children}</div>;

/** An `h3`; `render={<h2 />}` sets the level (Base UI's `render`, as on `Card.Header.Label`). */
export type CardTitleWebProps = CardTitleProps &
	Omit<CardTitleWebOnlyProps, 'render'> & {
		/** Replaces the element: `render={<h2 />}` keeps the look and changes the tag, or a function gets the props. */
		render?: useRender.ComponentProps<'h3'>['render'];
	};
const CardTitle = ({ className, children, render }: CardTitleWebProps) =>
	useRender({ defaultTagName: 'h3', render, props: { className: cn(cardTitle, 'truncate', className), children } });
const CardDescription = ({ className, children }: CardPartProps) => (
	<p className={cn(cardDescription, className)}>{children}</p>
);
const CardFooter = ({ className, children }: CardPartProps) => (
	<div className={cn(cardFooter, className)}>{children}</div>
);

/**
 * The double-wall card: `Card` is the frame, `Card.Header` its row (`Card.Header.Heading` = `Card.Header.Icon` +
 * `Card.Header.Label`, then any action), `Card.Body` the inner panel (`Card.Title` + `Card.Description` in it),
 * `Card.Footer` the bottom line of the body. Each part carries its skeleton.
 */
export const Card = Object.assign(CardRoot, {
	Header: Object.assign(CardHeader, {
		Skeleton: CardHeaderSkeleton,
		Heading: Object.assign(CardHeading, { Skeleton: CardHeadingSkeleton }),
		Icon: Object.assign(CardIcon, { Skeleton: CardIconSkeleton }),
		Label: Object.assign(CardLabel, { Skeleton: CardLabelSkeleton }),
	}),
	Body: Object.assign(CardBody, { Skeleton: CardBodySkeleton }),
	Title: Object.assign(CardTitle, { Skeleton: CardTitleSkeleton }),
	Description: Object.assign(CardDescription, { Skeleton: CardDescriptionSkeleton }),
	Footer: Object.assign(CardFooter, { Skeleton: CardFooterSkeleton }),
	Skeleton: CardSkeleton,
});

export type {
	CardIconSkeletonProps,
	CardLabelSkeletonProps,
	CardLineSkeletonProps,
	CardPartProps,
	CardProps,
	CardSkeletonProps,
} from './card.contract';
