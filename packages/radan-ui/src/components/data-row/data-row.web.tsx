import { cn } from '../../lib/cn';
import type { DataRowLabelProps, DataRowListProps, DataRowPartProps } from './data-row.contract';
import {
	DataRowIconSkeleton,
	DataRowLabelSkeleton,
	DataRowListSkeleton,
	DataRowSkeleton,
	DataRowValueSkeleton,
} from './data-row.skeleton.web';
import { dataRow, dataRowIcon, dataRowLabel, dataRowList, dataRowSecondary, dataRowValue } from './data-row.variants';

/** A `dl`: each row is a name–value group. */
const DataRowList = ({ variant, className, children }: DataRowListProps) => (
	<dl className={cn(dataRowList({ variant }), className)}>{children}</dl>
);
/** A row: a `div` group of the `dl` (one `dt`, one or two `dd`). */
const DataRowRoot = ({ className, children }: DataRowPartProps) => (
	<div className={cn(dataRow, className)}>{children}</div>
);
/** The `dt`: the icon, the text and any inline mark (a legend dot), on one line cut with an ellipsis. */
const DataRowLabel = ({ title, className, children }: DataRowLabelProps) => (
	<dt title={title} className={cn(dataRowLabel, className)}>
		{children}
	</dt>
);
// The svg inside fills the 16 px slot.
const DataRowIcon = ({ className, children }: DataRowPartProps) => (
	<span aria-hidden className={cn(dataRowIcon, '[&_svg]:size-full', className)}>
		{children}
	</span>
);
const DataRowSecondary = ({ className, children }: DataRowPartProps) => (
	<dd className={cn(dataRowSecondary, className)}>{children}</dd>
);
const DataRowValue = ({ className, children }: DataRowPartProps) => (
	<dd className={cn(dataRowValue, className)}>{children}</dd>
);

/**
 * A label–value row: `DataRow.List` (a `dl`) holds `DataRow`s; each composes `DataRow.Label` (with `DataRow.Icon` first,
 * then its text), an optional `DataRow.Secondary`, then `DataRow.Value`. Each part carries its skeleton.
 */
export const DataRow = Object.assign(DataRowRoot, {
	List: Object.assign(DataRowList, { Skeleton: DataRowListSkeleton }),
	Label: Object.assign(DataRowLabel, { Skeleton: DataRowLabelSkeleton }),
	Icon: Object.assign(DataRowIcon, { Skeleton: DataRowIconSkeleton }),
	Secondary: Object.assign(DataRowSecondary, { Skeleton: DataRowValueSkeleton }),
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
