import { Children, cloneElement, createContext, Fragment, isValidElement, useContext, type ReactNode } from 'react';
import { View } from 'react-native';

import { cn } from '../../lib/cn';
import { BoneRegion } from '../bone-region/bone-region.native';
import { BoneTextLine } from '../bone-text-line/bone-text-line.native';
import { Bone } from '../bone/bone.native';
import type {
	DataRowHintSkeletonProps,
	DataRowIconSkeletonProps,
	DataRowLabelSkeletonProps,
	DataRowSecondarySkeletonProps,
	DataRowSkeletonProps,
	DataRowValueSkeletonProps,
	DataRowListSkeletonProps,
	DataRowListVariant,
	DataRowPartProps,
} from './data-row.contract';
import { labelSlots } from './data-row.slots';
import {
	dataRow,
	dataRowBody,
	dataRowIcon,
	dataRowLabel,
	dataRowLine,
	dataRowNativeList,
	dataRowMark,
	dataRowNativeDivider,
	dataRowNativeItem,
} from './data-row.variants';

/** The list's variant, read by each row for its padding; `undefined` outside a list (no padding, as on web). */
const DataRowListContext = createContext<DataRowListVariant | undefined>(undefined);

/** The rows, through fragments and arrays (a fragment is transparent in the web `dl` too); keys stay unique by path. */
const rowsOf = (children: ReactNode, path = ''): ReactNode[] =>
	Children.toArray(children).flatMap((child) => {
		if (!isValidElement<{ children?: ReactNode }>(child)) {
			return [child];
		}
		const key = `${path}${String(child.key)}`;
		return child.type === Fragment ? rowsOf(child.props.children, `${key}/`) : [cloneElement(child, { key })];
	});

/** The list's rows, with the hairline between them when divided (the web's `divide-y`); every row reads the variant. */
export const DataRowRows = ({
	variant = 'divided',
	children,
}: {
	variant?: DataRowListVariant;
	children: ReactNode;
}) => (
	<DataRowListContext value={variant}>
		{rowsOf(children).flatMap((row, i) =>
			variant === 'divided' && i > 0
				? // react-doctor-disable-next-line react-doctor/no-array-index-as-key -- a divider has no identity of its own: it sits between two rows that carry theirs, its place is its key
					[<View key={`divider-${i}`} importantForAccessibility="no" className={dataRowNativeDivider} />, row]
				: [row],
		)}
	</DataRowListContext>
);

/** The row's classes: `flex-row` (a View is a column), plus its padding inside a list. */
export const useDataRowClass = (className?: string) => {
	const variant = useContext(DataRowListContext);
	return cn(dataRow, 'flex-row', variant && dataRowNativeItem[variant], className);
};

/** The list's skeleton: a loading region with the real list's classes (`gap-0` cancels the region's own gap). */
export const DataRowListSkeleton = ({ label, variant, className, children }: DataRowListSkeletonProps) => (
	<BoneRegion label={label} className={cn(dataRowNativeList, 'gap-0', className)}>
		<DataRowRows variant={variant}>{children}</DataRowRows>
	</BoneRegion>
);

export const DataRowSkeleton = ({ className, children }: DataRowSkeletonProps) => (
	<View className={useDataRowClass(className)}>{children}</View>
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
		<View className={cn(dataRowLabel, 'flex-row', className)}>
			{slots.icon}
			<View className={dataRowBody}>
				<View className={cn(dataRowLine, 'flex-row')}>
					{/* Shrinks like the real text (never pushes the mark or the values out of the row). */}
					<BoneTextLine size={size} width={width} className="min-w-0 max-w-full" />
					{slots.mark}
				</View>
				{slots.hint}
			</View>
		</View>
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
	<View className={cn(dataRowMark, 'flex-row', className)}>{children}</View>
);
