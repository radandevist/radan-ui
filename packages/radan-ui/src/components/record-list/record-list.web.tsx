import { cn } from '../../lib/cn';
import type { RecordListItemProps, RecordListPartProps } from './record-list.contract';
import {
	RecordListDetailsSkeleton,
	RecordListItemSkeleton,
	RecordListSkeleton,
	RecordListStatusSkeleton,
	RecordListTitleSkeleton,
} from './record-list.skeleton.web';
import {
	recordList,
	recordListDetails,
	recordListDetailsLeading,
	recordListDivided,
	recordListItem,
	recordListStatus,
	recordListStatusText,
	recordListTitle,
	recordListTitleLeading,
} from './record-list.variants';

// A pressable row is a button: the web-only states (hover, keyboard focus drawn inside the frame) live here, not in the variants.
const recordListButton =
	'cursor-pointer text-left outline-none hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset';

const RecordListRoot = ({ className, children }: RecordListPartProps) => (
	<ul className={cn(recordList, recordListDivided, className)}>{children}</ul>
);

/** A row: static, or with `onPress` one real button holding the whole row (phrasing content only inside it). */
const RecordListItem = ({ onPress, accessibilityLabel, className, children }: RecordListItemProps) =>
	onPress ? (
		<li>
			<button
				type="button"
				aria-label={accessibilityLabel}
				onClick={onPress}
				className={cn(recordListItem, recordListButton, className)}
			>
				{children}
			</button>
		</li>
	) : (
		<li className={cn(recordListItem, className)}>{children}</li>
	);

const RecordListTitle = ({ className, children }: RecordListPartProps) => (
	<span className={cn(recordListTitle, recordListTitleLeading, 'truncate', className)}>{children}</span>
);
const RecordListStatus = ({ className, children }: RecordListPartProps) => (
	<span className={cn('flex', recordListStatus, recordListStatusText, recordListDetailsLeading, className)}>
		{children}
	</span>
);
const RecordListDetails = ({ className, children }: RecordListPartProps) => (
	<span className={cn(recordListDetails, recordListDetailsLeading, 'line-clamp-2 break-words', className)}>
		{children}
	</span>
);

/**
 * The phone list of a table: `RecordList` (a `ul`) holds `RecordList.Item`s (static, or pressable with `onPress`), each
 * composing `RecordList.Title` (one line, cut), `RecordList.Status` (a pill, never cut) and `RecordList.Details`
 * (muted, two lines at most). Put it in `DataTable.Cards` for a table's ready-made phone view, or use it alone. Each part
 * carries its skeleton.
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
