import { cn } from '../../lib/cn';
import { BonePill } from '../bone-pill/bone-pill.web';
import { BoneRegion } from '../bone-region/bone-region.web';
import { BoneTextLine } from '../bone-text-line/bone-text-line.web';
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
	recordListDivided,
	recordListItem,
	recordListStatus,
	recordListTitle,
} from './record-list.variants';

/** The list's skeleton: a loading region in the real frame (`gap-0` cancels the region's own gap). */
export const RecordListSkeleton = ({ label, className, children }: RecordListSkeletonProps) => (
	<BoneRegion label={label} className={cn(recordList, recordListDivided, 'gap-0', className)}>
		{children}
	</BoneRegion>
);

export const RecordListItemSkeleton = ({ className, children }: RecordListItemSkeletonProps) => (
	<div className={cn(recordListItem, className)}>{children}</div>
);

/** The title's bone: a 15 px text line (`size` md) in the title's own box. */
export const RecordListTitleSkeleton = ({ width = 'w-2/3', className }: RecordListTitleSkeletonProps) => (
	<div className={cn(recordListTitle, className)}>
		<BoneTextLine size="md" width={width} />
	</div>
);

/** The status' bone: a 24 px pill. */
export const RecordListStatusSkeleton = ({ width = 'w-16', className }: RecordListStatusSkeletonProps) => (
	<div className={cn('flex', recordListStatus, className)}>
		<BonePill width={width} />
	</div>
);

/** The details' bone: a 13 px muted text line, on its own full line. */
export const RecordListDetailsSkeleton = ({ width = 'w-1/2', className }: RecordListDetailsSkeletonProps) => (
	<div className={cn(recordListDetails, className)}>
		<BoneTextLine size="sm" width={width} />
	</div>
);
