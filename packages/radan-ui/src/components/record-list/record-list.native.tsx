import { Children, isValidElement } from 'react';
import { Pressable, Text, View } from 'react-native';

import { cn } from '../../lib/cn';
import type { RecordListItemProps, RecordListPartProps } from './record-list.contract';
import {
	RecordListDetailsSkeleton,
	RecordListItemSkeleton,
	RecordListRows,
	RecordListSkeleton,
	RecordListStatusSkeleton,
	RecordListTitleSkeleton,
} from './record-list.skeleton.native';
import {
	recordList,
	recordListDetails,
	recordListItem,
	recordListNativeDetailsLeading,
	recordListNativePressed,
	recordListNativeTitleLeading,
	recordListStatus,
	recordListStatusText,
	recordListTitle,
} from './record-list.variants';

const RecordListRoot = ({ className, children }: RecordListPartProps) => (
	<View className={cn(recordList, className)}>
		<RecordListRows>{children}</RecordListRows>
	</View>
);

/** A row: static, or with `onPress` one Pressable (role button) holding the whole row. */
const RecordListItem = ({ onPress, accessibilityLabel, className, children }: RecordListItemProps) =>
	onPress ? (
		<Pressable
			accessibilityRole="button"
			accessibilityLabel={accessibilityLabel}
			onPress={onPress}
			className={cn(recordListItem, 'flex-row', recordListNativePressed, className)}
		>
			{children}
		</Pressable>
	) : (
		<View className={cn(recordListItem, 'flex-row', className)}>{children}</View>
	);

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
 * at most). Each part carries its skeleton.
 */
export const RecordList = Object.assign(RecordListRoot, {
	Item: Object.assign(RecordListItem, { Skeleton: RecordListItemSkeleton }),
	Title: Object.assign(RecordListTitle, { Skeleton: RecordListTitleSkeleton }),
	Status: Object.assign(RecordListStatus, { Skeleton: RecordListStatusSkeleton }),
	Details: Object.assign(RecordListDetails, { Skeleton: RecordListDetailsSkeleton }),
	Skeleton: RecordListSkeleton,
});

export type {
	RecordListItemProps,
	RecordListLineSkeletonProps,
	RecordListPartProps,
	RecordListSkeletonProps,
} from './record-list.contract';
