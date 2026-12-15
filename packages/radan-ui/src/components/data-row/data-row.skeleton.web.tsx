import { cn } from '../../lib/cn';
import { BoneRegion } from '../bone-region/bone-region.web';
import { BoneTextLine } from '../bone-text-line/bone-text-line.web';
import { Bone } from '../bone/bone.web';
import type {
	DataRowIconSkeletonProps,
	DataRowLineSkeletonProps,
	DataRowListSkeletonProps,
	DataRowPartProps,
} from './data-row.contract';
import { dataRow, dataRowIcon, dataRowList } from './data-row.variants';

/** The list's skeleton: a loading region with the real list's classes (`gap-0` cancels the region's own gap). */
export const DataRowListSkeleton = ({ label, variant, className, children }: DataRowListSkeletonProps) => (
	<BoneRegion label={label} className={cn(dataRowList({ variant }), 'gap-0', className)}>
		{children}
	</BoneRegion>
);

export const DataRowSkeleton = ({ className, children }: DataRowPartProps) => (
	<div className={cn(dataRow, className)}>{children}</div>
);

/** The label's bone: a 14 px text line in its 20 px line box, after the icon bone passed as `children`. */
export const DataRowLabelSkeleton = ({
	width = 'w-24',
	size = 'sm',
	className,
	children,
}: DataRowLineSkeletonProps) => (
	<div className={cn('flex min-w-0 flex-1 items-center', className)}>
		{children}
		<BoneTextLine size={size} width={width} />
	</div>
);

/** The icon's bone: the 16 px slot and its 8 px gap. */
export const DataRowIconSkeleton = ({ className }: DataRowIconSkeletonProps) => (
	<Bone className={cn(dataRowIcon, 'rounded', className)} />
);

/** A value's bone (secondary or main): a text line of the value's size (14 px by default). */
export const DataRowValueSkeleton = ({ width = 'w-14', size = 'sm', className }: DataRowLineSkeletonProps) => (
	<BoneTextLine size={size} width={width} className={cn('shrink-0', className)} />
);
