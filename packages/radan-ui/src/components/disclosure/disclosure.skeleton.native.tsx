import { Children, Fragment, cloneElement, isValidElement, type ReactNode } from 'react';
import { View } from 'react-native';

import { cn } from '../../lib/cn';
import { BoneRegion } from '../bone-region/bone-region.native';
import { BoneTextLine } from '../bone-text-line/bone-text-line.native';
import { Bone } from '../bone/bone.native';
import type {
	DisclosureGroupSkeletonProps,
	DisclosureIconSkeletonProps,
	DisclosureLabelSkeletonProps,
	DisclosureMetaSkeletonProps,
	DisclosureSkeletonProps,
} from './disclosure.contract';
import {
	disclosureChevron,
	disclosureGroup,
	disclosureIcon,
	disclosureMeta,
	disclosureMetaFit,
	disclosureNativeDivider,
	disclosureNativeMetaBeforeChevron,
	disclosureNativeRow,
} from './disclosure.variants';

// The rows of a group, fragments opened (a `.map()` in a fragment is still rows). The key carries the path through the
// fragments: two fragments give the same keys, and without the path rows would clash and a removed one would stay.
const rows = (children: ReactNode, path = ''): ReactNode[] =>
	Children.toArray(children).flatMap((child) => {
		if (!isValidElement<{ children?: ReactNode }>(child)) {
			return [child];
		}
		const key = `${path}${String(child.key)}`;
		return child.type === Fragment ? rows(child.props.children, `${key}/`) : [cloneElement(child, { key })];
	});

/** Native has no `divide-y`: the group's rows with the hairline drawn between each two (shared by the real group). */
export const DisclosureRows = ({ children }: { children: ReactNode }) =>
	rows(children).map((row, index) => (
		// react-doctor-disable-next-line react-doctor/no-array-index-as-key -- every element has its path as key (see `rows`); the index only keys a bare text, which has no identity
		<Fragment key={isValidElement(row) && row.key !== null ? row.key : index}>
			{index > 0 && <View className={disclosureNativeDivider} />}
			{row}
		</Fragment>
	));

/** The group's skeleton: a loading region with the real group's classes (`gap-0` cancels the region's own gap). */
export const DisclosureGroupSkeleton = ({ label, className, children }: DisclosureGroupSkeletonProps) => (
	<BoneRegion label={label} className={cn(disclosureGroup, 'gap-0', className)}>
		<DisclosureRows>{children}</DisclosureRows>
	</BoneRegion>
);

/**
 * A row's skeleton, in the real row's frame: compose `Disclosure.Icon.Skeleton`, `Disclosure.Label.Skeleton` and
 * `Disclosure.Meta.Skeleton` inside; the chevron's bone comes with it, as the chevron comes with the Trigger.
 */
export const DisclosureSkeleton = ({ className, children }: DisclosureSkeletonProps) => (
	<View className={cn(disclosureNativeRow, 'flex-row', className)}>
		{children}
		<View className={disclosureChevron}>
			<Bone className="size-full rounded" />
		</View>
	</View>
);

/** The icon's bone: the 20 px slot. */
export const DisclosureIconSkeleton = ({ className }: DisclosureIconSkeletonProps) => (
	<Bone className={cn(disclosureIcon, 'rounded', className)} />
);

/** The label's bone: a 15 px text line in its 20 px line box. */
export const DisclosureLabelSkeleton = ({ width = 'w-24', className }: DisclosureLabelSkeletonProps) => (
	<BoneTextLine size="md" width={width} className={cn('min-w-0 max-w-full', className)} />
);

/** The meta's bone: its 13 px text on the row's 20 px line, in the meta's frame (right-aligned, 4 px from the chevron). */
export const DisclosureMetaSkeleton = ({ width = 'w-12', className }: DisclosureMetaSkeletonProps) => (
	<View
		className={cn(disclosureMeta, 'flex-row', disclosureMetaFit.muted, disclosureNativeMetaBeforeChevron, className)}
	>
		<BoneTextLine size="sm" width={width} className="min-w-0 max-w-full" />
	</View>
);
