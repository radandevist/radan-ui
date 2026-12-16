import { cn } from '../../lib/cn';
import { BoneRegion } from '../bone-region/bone-region.web';
import { BoneTextLine } from '../bone-text-line/bone-text-line.web';
import { Bone } from '../bone/bone.web';
import type {
	DisclosureGroupSkeletonProps,
	DisclosureIconSkeletonProps,
	DisclosureLineSkeletonProps,
	DisclosurePartProps,
} from './disclosure.contract';
import {
	disclosureChevron,
	disclosureGroup,
	disclosureIcon,
	disclosureMeta,
	disclosureRow,
} from './disclosure.variants';

/** The group's skeleton: a loading region with the real group's classes (`gap-0` cancels the region's own gap). */
export const DisclosureGroupSkeleton = ({ label, className, children }: DisclosureGroupSkeletonProps) => (
	<BoneRegion label={label} className={cn(disclosureGroup, 'gap-0', className)}>
		{children}
	</BoneRegion>
);

/**
 * A row's skeleton, in the real row's frame: compose `Disclosure.Icon.Skeleton`, `Disclosure.Label.Skeleton` and
 * `Disclosure.Meta.Skeleton` inside; the chevron's bone comes with it, as the chevron comes with the Trigger.
 */
export const DisclosureSkeleton = ({ className, children }: DisclosurePartProps) => (
	<div className={cn(disclosureRow, className)}>
		{children}
		<Bone className={cn(disclosureChevron, 'rounded')} />
	</div>
);

/** The icon's bone: the 20 px slot. */
export const DisclosureIconSkeleton = ({ className }: DisclosureIconSkeletonProps) => (
	<Bone className={cn(disclosureIcon, 'rounded', className)} />
);

/** The label's bone: a 15 px text line in its 20 px line box. */
export const DisclosureLabelSkeleton = ({ width = 'w-24', className }: DisclosureLineSkeletonProps) => (
	<BoneTextLine size="md" width={width} className={cn('min-w-0 max-w-full', className)} />
);

/** The meta's bone: its 13 px text on the row's 20 px line, in the meta's frame (right-aligned, 4 px from the chevron). */
export const DisclosureMetaSkeleton = ({ width = 'w-12', className }: DisclosureLineSkeletonProps) => (
	<div className={cn(disclosureMeta, className)}>
		{/* Shrinks like the real meta text (never pushes the chevron out of the row). */}
		<BoneTextLine size="sm" width={width} className="min-w-0 max-w-full" />
	</div>
);
