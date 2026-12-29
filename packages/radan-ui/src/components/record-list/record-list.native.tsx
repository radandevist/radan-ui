/* oxlint-disable react-doctor/no-multi-component-file -- compound component: its parts live beside the root (docs/rules/composition.md) */
import { Children, isValidElement } from 'react';
import { Pressable, Text, View } from 'react-native';

import { cn } from '../../lib/cn';
import type { RecordListItemProps, RecordListPartProps } from './record-list.contract';
import {
	RecordListActionSkeleton,
	RecordListDetailsSkeleton,
	RecordListItemSkeleton,
	RecordListLeadSkeleton,
	RecordListRows,
	RecordListSkeleton,
	RecordListStatusSkeleton,
	RecordListTitleSkeleton,
} from './record-list.skeleton.native';
import { slotsOf } from './record-list.slots';
import {
	recordList,
	recordListAction,
	recordListDetails,
	recordListItem,
	recordListItemBeside,
	recordListLead,
	recordListNativeDetailsLeading,
	recordListNativePressed,
	recordListNativeTitleLeading,
	recordListSlotted,
	recordListStatus,
	recordListStatusText,
	recordListTitle,
} from './record-list.variants';

const RecordListRoot = ({ className, children }: RecordListPartProps) => (
	<View className={cn(recordList, className)}>
		<RecordListRows>{children}</RecordListRows>
	</View>
);

/** A control before the row (a checkbox), outside its button. */
const RecordListLead = ({ className, children }: RecordListPartProps) => (
	<View className={cn(recordListLead, className)}>{children}</View>
);
/** A control after the row (a menu, a switch), outside its button. */
const RecordListAction = ({ className, children }: RecordListPartProps) => (
	<View className={cn(recordListAction, className)}>{children}</View>
);

/** A row: static, or with `onPress` one Pressable (role button) holding the whole row, a `Lead` and an `Action` beside it. */
const RecordListItem = ({ onPress, accessibilityLabel, className, children }: RecordListItemProps) => {
	const { lead, action, content, beside } = slotsOf(children, RecordListLead, RecordListAction);
	const own = beside ? recordListItemBeside : className;
	const row = onPress ? (
		<Pressable
			accessibilityRole="button"
			accessibilityLabel={accessibilityLabel}
			onPress={onPress}
			className={cn(recordListItem, 'flex-row', recordListNativePressed, own)}
		>
			{content}
		</Pressable>
	) : (
		<View className={cn(recordListItem, 'flex-row', own)}>{content}</View>
	);
	if (!beside) {
		return row;
	}
	return (
		<View className={cn(recordListSlotted, 'flex-row', className)}>
			{lead}
			{row}
			{action}
		</View>
	);
};

const RecordListTitle = ({ className, children }: RecordListPartProps) => (
	<Text numberOfLines={1} className={cn(recordListTitle, recordListNativeTitleLeading, className)}>
		{children}
	</Text>
);
const RecordListStatus = ({ className, children }: RecordListPartProps) => (
	<View className={cn(recordListStatus, className)}>
		{/* Bare text (a string, or pieces as in `{n} %`) crashes in a View. */}
		{Children.toArray(children).some((child) => isValidElement(child)) ? (
			children
		) : (
			<Text className={cn(recordListStatusText, recordListNativeDetailsLeading)}>{children}</Text>
		)}
	</View>
);
const RecordListDetails = ({ className, children }: RecordListPartProps) => (
	<Text numberOfLines={2} className={cn(recordListDetails, recordListNativeDetailsLeading, className)}>
		{children}
	</Text>
);

/**
 * The phone list of a table: `RecordList` holds `RecordList.Item`s (static, or pressable with `onPress`), each composing
 * `RecordList.Title` (one line, cut), `RecordList.Status` (a pill, never cut) and `RecordList.Details` (muted, two lines
 * at most). `RecordList.Lead` and `RecordList.Action` hold a control before and after the row, outside its button. Each part carries its skeleton.
 */
export const RecordList = Object.assign(RecordListRoot, {
	Item: Object.assign(RecordListItem, { Skeleton: RecordListItemSkeleton }),
	Title: Object.assign(RecordListTitle, { Skeleton: RecordListTitleSkeleton }),
	Status: Object.assign(RecordListStatus, { Skeleton: RecordListStatusSkeleton }),
	Lead: Object.assign(RecordListLead, { Skeleton: RecordListLeadSkeleton }),
	Action: Object.assign(RecordListAction, { Skeleton: RecordListActionSkeleton }),
	Details: Object.assign(RecordListDetails, { Skeleton: RecordListDetailsSkeleton }),
	Skeleton: RecordListSkeleton,
});

export type {
	RecordListActionProps,
	RecordListActionSkeletonProps,
	RecordListItemProps,
	RecordListLeadProps,
	RecordListLeadSkeletonProps,
	RecordListLineSkeletonProps,
	RecordListPartProps,
	RecordListSkeletonProps,
} from './record-list.contract';
