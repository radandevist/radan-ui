import type { ReactNode } from 'react';
import { View } from 'react-native';

import { cn } from '../../lib/cn';
import { flattenChildren } from '../../lib/flatten-children';
import { BonePill } from '../bone-pill/bone-pill.native';
import { BoneRegion } from '../bone-region/bone-region.native';
import { BoneTextLine } from '../bone-text-line/bone-text-line.native';
import { Bone } from '../bone/bone.native';
import type {
	RecordListActionSkeletonProps,
	RecordListDetailsSkeletonProps,
	RecordListItemSkeletonProps,
	RecordListLeadSkeletonProps,
	RecordListSkeletonProps,
	RecordListStatusSkeletonProps,
	RecordListTitleSkeletonProps,
} from './record-list.contract';
import { slotsOf } from './record-list.slots';
import {
	recordList,
	recordListAction,
	recordListActionBone,
	recordListDetails,
	recordListItem,
	recordListItemBeside,
	recordListLead,
	recordListLeadBone,
	recordListNativeDivider,
	recordListSlotted,
	recordListStatus,
	recordListTitle,
} from './record-list.variants';

/** The rows with the hairline between them (the web's `divide-y`). */
export const RecordListRows = ({ children }: { children?: ReactNode }) =>
	flattenChildren(children).flatMap((row, i) =>
		i > 0
			? // react-doctor-disable-next-line react-doctor/no-array-index-as-key -- a divider has no identity of its own: it sits between two rows that carry theirs, its place is its key
				[<View key={`divider-${i}`} importantForAccessibility="no" className={recordListNativeDivider} />, row]
			: [row],
	);

/** The list's skeleton: a loading region in the real frame (`gap-0` cancels the region's own gap). */
export const RecordListSkeleton = ({ label, className, children }: RecordListSkeletonProps) => (
	<BoneRegion label={label} className={cn(recordList, 'gap-0', className)}>
		<RecordListRows>{children}</RecordListRows>
	</BoneRegion>
);

/** The lead's bone: a 16 px checkbox, unless given children. */
export const RecordListLeadSkeleton = ({ className, children }: RecordListLeadSkeletonProps) => (
	<View className={cn(recordListLead, className)}>{children ?? <Bone className={recordListLeadBone} />}</View>
);

/** The action's bone: a 32 px icon button, unless given children. */
export const RecordListActionSkeleton = ({ className, children }: RecordListActionSkeletonProps) => (
	<View className={cn(recordListAction, className)}>{children ?? <Bone className={recordListActionBone} />}</View>
);

export const RecordListItemSkeleton = ({ className, children }: RecordListItemSkeletonProps) => {
	const { lead, action, content, beside } = slotsOf(children, RecordListLeadSkeleton, RecordListActionSkeleton);
	if (!beside) {
		return <View className={cn(recordListItem, 'flex-row', className)}>{children}</View>;
	}
	return (
		<View className={cn(recordListSlotted, 'flex-row', className)}>
			{lead}
			<View className={cn(recordListItem, 'flex-row', recordListItemBeside)}>{content}</View>
			{action}
		</View>
	);
};

/** The title's bone: a 15 px text line in the title's own box. */
export const RecordListTitleSkeleton = ({ width = 'w-2/3', className }: RecordListTitleSkeletonProps) => (
	<View className={cn(recordListTitle, className)}>
		<BoneTextLine size="md" width={width} />
	</View>
);

/** The status' bone: a 24 px pill. */
export const RecordListStatusSkeleton = ({ width = 'w-16', className }: RecordListStatusSkeletonProps) => (
	<View className={cn(recordListStatus, className)}>
		<BonePill width={width} />
	</View>
);

/** The details' bone: a 13 px text line on its own full line. */
export const RecordListDetailsSkeleton = ({ width = 'w-1/2', className }: RecordListDetailsSkeletonProps) => (
	<View className={cn(recordListDetails, className)}>
		<BoneTextLine size="sm" width={width} />
	</View>
);
