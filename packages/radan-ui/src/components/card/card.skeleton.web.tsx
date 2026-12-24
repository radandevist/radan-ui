import { cn } from '../../lib/cn';
import { BoneLine } from '../bone-line/bone-line.web';
import { BoneRegion } from '../bone-region/bone-region.web';
import { BoneTextLine } from '../bone-text-line/bone-text-line.web';
import { Bone } from '../bone/bone.web';
import type {
	CardDescriptionSkeletonProps,
	CardIconSkeletonProps,
	CardLabelSkeletonProps,
	CardPartProps,
	CardSkeletonProps,
	CardTitleSkeletonProps,
} from './card.contract';
import {
	card,
	cardBody,
	cardDescription,
	cardFooter,
	cardHeader,
	cardHeading,
	cardIcon,
	cardTitle,
} from './card.variants';

// The real frame and rows, only their content is missing: compose BoneLine / BonePill / BoneText inside.
export const CardSkeleton = ({ label, className, children }: CardSkeletonProps) => (
	<BoneRegion label={label} className={cn(card, className)}>
		{children}
	</BoneRegion>
);

export const CardHeaderSkeleton = ({ className, children }: CardPartProps) => (
	<div className={cn(cardHeader, className)}>{children}</div>
);

export const CardHeadingSkeleton = ({ className, children }: CardPartProps) => (
	<div className={cn(cardHeading, className)}>{children}</div>
);

/** The icon bone: the 14 px slot. */
export const CardIconSkeleton = ({ className }: CardIconSkeletonProps) => (
	<Bone className={cn(cardIcon, 'rounded', className)} />
);

/** The label bone: one 16 px line, the height of the 12 px capitals' line box. */
export const CardLabelSkeleton = ({ width = 'w-24', className }: CardLabelSkeletonProps) => (
	<BoneLine size="sm" width={width} className={className} />
);

export const CardBodySkeleton = ({ className, children }: CardPartProps) => (
	<div className={cn(cardBody, className)}>{children}</div>
);

/** The title bone: a 16 px bar centred in the title's own line box, so stacked lines keep their gap. */
export const CardTitleSkeleton = ({ width = 'w-2/3', className }: CardTitleSkeletonProps) => (
	<div className={cn(cardTitle, 'flex h-lh items-center', className)}>
		<BoneTextLine size="md" width={width} className="w-full" />
	</div>
);

/** The description bone: a 12 px bar centred in the description's line box. */
export const CardDescriptionSkeleton = ({ width = 'w-1/2', className }: CardDescriptionSkeletonProps) => (
	<div className={cn(cardDescription, 'flex h-lh items-center', className)}>
		<BoneTextLine size="xs" width={width} className="w-full" />
	</div>
);

export const CardFooterSkeleton = ({ className, children }: CardPartProps) => (
	<div className={cn(cardFooter, className)}>{children}</div>
);
