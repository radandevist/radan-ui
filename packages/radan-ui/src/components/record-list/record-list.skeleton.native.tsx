import { Children, cloneElement, Fragment, isValidElement, type ReactNode } from 'react';
import { View } from 'react-native';

import { cn } from '../../lib/cn';
import { BonePill } from '../bone-pill/bone-pill.native';
import { BoneRegion } from '../bone-region/bone-region.native';
import { BoneTextLine } from '../bone-text-line/bone-text-line.native';
import type {
	RecordListDetailsSkeletonProps,
	RecordListItemSkeletonProps,
	RecordListSkeletonProps,
	RecordListStatusSkeletonProps,
	RecordListTitleSkeletonProps,
} from './record-list.contract';
import {
	recordList,
	recordListDetails,
	recordListItem,
	recordListNativeDivider,
	recordListStatus,
	recordListTitle,
} from './record-list.variants';

/** The rows, through fragments and arrays (a fragment is transparent in the web `ul` too); keys stay unique by path. */
const rowsOf = (children: ReactNode, path = ''): ReactNode[] =>
	Children.toArray(children).flatMap((child) => {
		if (!isValidElement<{ children?: ReactNode }>(child)) {
			return [child];
		}
		const key = `${path}${String(child.key)}`;
		return child.type === Fragment ? rowsOf(child.props.children, `${key}/`) : [cloneElement(child, { key })];
	});

/** The rows with the hairline between them (the web's `divide-y`). */
export const RecordListRows = ({ children }: { children?: ReactNode }) =>
	rowsOf(children).flatMap((row, i) =>
		i > 0
			? [<View key={`divider-${i}`} importantForAccessibility="no" className={recordListNativeDivider} />, row]
			: [row],
	);

/** The list's skeleton: a loading region in the real frame (`gap-0` cancels the region's own gap). */
export const RecordListSkeleton = ({ label, className, children }: RecordListSkeletonProps) => (
	<BoneRegion label={label} className={cn(recordList, 'gap-0', className)}>
		<RecordListRows>{children}</RecordListRows>
	</BoneRegion>
);

export const RecordListItemSkeleton = ({ className, children }: RecordListItemSkeletonProps) => (
	<View className={cn(recordListItem, 'flex-row', className)}>{children}</View>
);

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
