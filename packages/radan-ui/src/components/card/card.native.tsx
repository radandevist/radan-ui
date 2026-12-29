/* oxlint-disable react-doctor/no-multi-component-file -- compound component: its parts live beside the root (docs/rules/composition.md) */
import { Text, View } from 'react-native';

import { cn } from '../../lib/cn';
import type {
	CardLabelNativeOnlyProps,
	CardLabelProps,
	CardPartProps,
	CardProps,
	CardTitleNativeOnlyProps,
	CardTitleProps,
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
} from './card.skeleton.native';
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
	cardTitleNativeLeading,
} from './card.variants';

const CardRoot = ({ className, children }: CardProps) => <View className={cn(card, className)}>{children}</View>;
const CardHeader = ({ className, children }: CardPartProps) => (
	<View className={cn(cardHeader, className)}>{children}</View>
);
const CardHeading = ({ className, children }: CardPartProps) => (
	<View className={cn(cardHeading, className)}>{children}</View>
);
const CardIcon = ({ className, children }: CardPartProps) => (
	<View className={cn(cardIcon, className)}>{children}</View>
);
/** `accessibilityRole="header"` announces the label as a heading (the native counterpart of the web `render={<h2 />}`). */
export type CardLabelNativeProps = CardLabelProps & CardLabelNativeOnlyProps;
const CardLabel = ({ className, children, accessibilityRole }: CardLabelNativeProps) => (
	<Text accessibilityRole={accessibilityRole} numberOfLines={1} className={cn(cardLabel, 'shrink', className)}>
		{children}
	</Text>
);
const CardBody = ({ className, children }: CardPartProps) => (
	<View className={cn(cardBody, className)}>{children}</View>
);

/** Announced as a heading (the native counterpart of the web `h3`). */
export type CardTitleNativeProps = CardTitleProps & CardTitleNativeOnlyProps;
const CardTitle = ({ className, children, accessibilityRole = 'header' }: CardTitleNativeProps) => (
	<Text
		accessibilityRole={accessibilityRole}
		numberOfLines={1}
		className={cn(cardTitle, cardTitleNativeLeading, className)}
	>
		{children}
	</Text>
);
const CardDescription = ({ className, children }: CardPartProps) => (
	<Text className={cn(cardDescription, className)}>{children}</Text>
);
const CardFooter = ({ className, children }: CardPartProps) => (
	<View className={cn(cardFooter, className)}>{children}</View>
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
