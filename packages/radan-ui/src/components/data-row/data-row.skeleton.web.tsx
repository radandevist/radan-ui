import { cn } from '../../lib/cn';
import { BoneRegion } from '../bone-region/bone-region.web';
import { BoneTextLine } from '../bone-text-line/bone-text-line.web';
import { Bone } from '../bone/bone.web';
import type {
	DataRowHintSkeletonProps,
	DataRowIconSkeletonProps,
	DataRowLabelSkeletonProps,
	DataRowSecondarySkeletonProps,
	DataRowSkeletonProps,
	DataRowValueSkeletonProps,
	DataRowListSkeletonProps,
	DataRowPartProps,
} from './data-row.contract';
import { labelSlots } from './data-row.slots';
import {
	dataRow,
	dataRowBody,
	dataRowIcon,
	dataRowLabel,
	dataRowLine,
	dataRowList,
	dataRowMark,
} from './data-row.variants';

/** The list's skeleton: a loading region with the real list's classes (`gap-0` cancels the region's own gap). */
export const DataRowListSkeleton = ({ label, variant, className, children }: DataRowListSkeletonProps) => (
	<BoneRegion label={label} className={cn(dataRowList({ variant }), 'gap-0', className)}>
		{children}
	</BoneRegion>
);

export const DataRowSkeleton = ({ className, children }: DataRowSkeletonProps) => (
	<div className={cn(dataRow, className)}>{children}</div>
);

/** The icon's bone: the 20 px slot. */
export const DataRowIconSkeleton = ({ className }: DataRowIconSkeletonProps) => (
	<Bone className={cn(dataRowIcon, 'rounded', className)} />
);

/** A hint's bone: a 12 px line in its 16 px box. */
export const DataRowHintSkeleton = ({ width = 'w-20', className }: DataRowHintSkeletonProps) => (
	<BoneTextLine size="xs" width={width} className={className} />
);

/**
 * The label's skeleton, laid out like the real label: `DataRow.Icon.Skeleton` first, the text bone (`width`, `size`),
 * a `DataRow.Mark` (holding a legend dot's bone) after it, `DataRow.Hint.Skeleton` under it.
 */
export const DataRowLabelSkeleton = ({
	width = 'w-24',
	size = 'md',
	className,
	children,
}: DataRowLabelSkeletonProps) => {
	const slots = labelSlots(children, { icon: DataRowIconSkeleton, mark: DataRowMarkPart, hint: DataRowHintSkeleton });
	return (
		<div className={cn(dataRowLabel, className)}>
			{slots.icon}
			<div className={dataRowBody}>
				<div className={dataRowLine}>
					{/* Shrinks like the real text (never pushes the mark or the values out of the row). */}
					<BoneTextLine size={size} width={width} className="min-w-0 max-w-full" />
					{slots.mark}
				</div>
				{slots.hint}
			</div>
		</div>
	);
};

/** A value's bone (secondary or main): a text line of the value's size (15 px by default). */
export const DataRowValueSkeleton = ({ width = 'w-14', size = 'md', className }: DataRowValueSkeletonProps) => (
	<BoneTextLine size={size} width={width} className={cn('shrink-0', className)} />
);

/** The secondary value's bone: its 13 px text on the row's 20 px line (`sm` bar). */
export const DataRowSecondarySkeleton = ({ width = 'w-10', size = 'sm', className }: DataRowSecondarySkeletonProps) => (
	<BoneTextLine size={size} width={width} className={cn('shrink-0', className)} />
);

/** `DataRow.Mark`: lives here so the label skeleton can sort it too; the same part in the real label. */
export const DataRowMarkPart = ({ className, children }: DataRowPartProps) => (
	<span className={cn(dataRowMark, className)}>{children}</span>
);
