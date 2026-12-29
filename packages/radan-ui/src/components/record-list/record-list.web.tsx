/* oxlint-disable react-doctor/no-multi-component-file -- compound component: its parts live beside the root (docs/rules/composition.md) */
import { cn } from '../../lib/cn';
import type { RecordListItemProps, RecordListPartProps } from './record-list.contract';
import {
	RecordListActionSkeleton,
	RecordListDetailsSkeleton,
	RecordListItemSkeleton,
	RecordListLeadSkeleton,
	RecordListSkeleton,
	RecordListStatusSkeleton,
	RecordListTitleSkeleton,
} from './record-list.skeleton.web';
import { slotsOf } from './record-list.slots';
import {
	recordList,
	recordListAction,
	recordListDetails,
	recordListDetailsLeading,
	recordListDivided,
	recordListItem,
	recordListItemBeside,
	recordListLead,
	recordListSlotted,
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

/** A control before the row (a checkbox), outside its button. */
const RecordListLead = ({ className, children }: RecordListPartProps) => (
	<div className={cn('flex', recordListLead, className)}>{children}</div>
);
/** A control after the row (a menu, a switch), outside its button. */
const RecordListAction = ({ className, children }: RecordListPartProps) => (
	<div className={cn('flex', recordListAction, className)}>{children}</div>
);

/**
 * A row: static, or with `onPress` one real button holding the whole row (phrasing content only inside it). A `Lead` and an
 * `Action` stand beside that button in the `li`: a control in a button would be invalid and out of a keyboard's reach.
 */
const RecordListItem = ({ onPress, accessibilityLabel, className, children }: RecordListItemProps) => {
	const { lead, action, content, beside } = slotsOf(children, RecordListLead, RecordListAction);
	const box = cn(recordListItem, onPress && recordListButton, beside ? recordListItemBeside : className);
	const row = beside ? cn(recordListSlotted, className) : undefined;
	if (!onPress && !beside) {
		return <li className={box}>{content}</li>;
	}
	// One tree with and without the slots: the button keeps its place, so its focus, when a selection mode adds a lead.
	return (
		<li className={row}>
			{lead}
			{onPress ? (
				<button type="button" aria-label={accessibilityLabel} onClick={onPress} className={box}>
					{content}
				</button>
			) : (
				<div className={box}>{content}</div>
			)}
			{action}
		</li>
	);
};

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
 * (muted, two lines at most). `RecordList.Lead` and `RecordList.Action` hold a control before and after the row, outside its
 * button. Put it in `DataTable.Cards` for a table's ready-made phone view, or use it alone. Each part
 * carries its skeleton.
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
