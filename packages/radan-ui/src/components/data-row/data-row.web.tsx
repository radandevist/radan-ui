/* oxlint-disable react-doctor/no-multi-component-file -- compound component: its parts live beside the root (docs/rules/composition.md) */
import { cn } from '../../lib/cn';
import type { DataRowLabelProps, DataRowListProps, DataRowPartProps } from './data-row.contract';
import {
	DataRowHintSkeleton,
	DataRowIconSkeleton,
	DataRowLabelSkeleton,
	DataRowListSkeleton,
	DataRowMarkPart,
	DataRowSecondarySkeleton,
	DataRowSkeleton,
	DataRowValueSkeleton,
} from './data-row.skeleton.web';
import { labelSlots } from './data-row.slots';
import {
	dataRow,
	dataRowBody,
	dataRowHint,
	dataRowIcon,
	dataRowLabel,
	dataRowLine,
	dataRowList,
	dataRowSecondary,
	dataRowText,
	dataRowValue,
} from './data-row.variants';

/** A `dl`: each row is a name–value group. */
const DataRowList = ({ variant, className, children }: DataRowListProps) => (
	<dl className={cn(dataRowList({ variant }), className)}>{children}</dl>
);
/** A row: a `div` group of the `dl` (one `dt`, one or two `dd`). */
const DataRowRoot = ({ className, children }: DataRowPartProps) => (
	<div className={cn(dataRow, className)}>{children}</div>
);
// The svg inside fills the 20 px slot.
const DataRowIcon = ({ className, children }: DataRowPartProps) => (
	<span aria-hidden className={cn(dataRowIcon, '[&_svg]:size-full', className)}>
		{children}
	</span>
);
/** A small line under the label's text ("paid on 12/03"). */
const DataRowHint = ({ className, children }: DataRowPartProps) => (
	<span className={cn(dataRowHint, className)}>{children}</span>
);
/** The `dt`: its children sorted by part (see `DataRowLabelProps`). */
const DataRowLabel = ({ title, className, children }: DataRowLabelProps) => {
	const slots = labelSlots(children, { icon: DataRowIcon, mark: DataRowMarkPart, hint: DataRowHint });
	return (
		<dt className={cn(dataRowLabel, className)}>
			{slots.icon}
			<span className={dataRowBody}>
				<span className={dataRowLine}>
					<span title={title} className={dataRowText}>
						{slots.text}
					</span>
					{slots.mark}
				</span>
				{slots.hint}
			</span>
		</dt>
	);
};
const DataRowSecondary = ({ className, children }: DataRowPartProps) => (
	<dd className={cn(dataRowSecondary, className)}>{children}</dd>
);
const DataRowValue = ({ className, children }: DataRowPartProps) => (
	<dd className={cn(dataRowValue, className)}>{children}</dd>
);

/**
 * A label–value row: `DataRow.List` (a `dl`) holds `DataRow`s; each composes `DataRow.Label` (`DataRow.Icon`, the text,
 * `DataRow.Mark`, `DataRow.Hint`), an optional `DataRow.Secondary`, then `DataRow.Value`. Each part carries its skeleton.
 */
export const DataRow = Object.assign(DataRowRoot, {
	List: Object.assign(DataRowList, { Skeleton: DataRowListSkeleton }),
	Label: Object.assign(DataRowLabel, { Skeleton: DataRowLabelSkeleton }),
	Icon: Object.assign(DataRowIcon, { Skeleton: DataRowIconSkeleton }),
	Mark: DataRowMarkPart,
	Hint: Object.assign(DataRowHint, { Skeleton: DataRowHintSkeleton }),
	Secondary: Object.assign(DataRowSecondary, { Skeleton: DataRowSecondarySkeleton }),
	Value: Object.assign(DataRowValue, { Skeleton: DataRowValueSkeleton }),
	Skeleton: DataRowSkeleton,
});

export type {
	DataRowIconSkeletonProps,
	DataRowLabelProps,
	DataRowLineSkeletonProps,
	DataRowListProps,
	DataRowListSkeletonProps,
	DataRowListVariant,
	DataRowPartProps,
} from './data-row.contract';
