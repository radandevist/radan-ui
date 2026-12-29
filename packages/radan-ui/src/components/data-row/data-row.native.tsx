/* oxlint-disable react-doctor/no-multi-component-file -- compound component: its parts live beside the root (docs/rules/composition.md) */
import { cloneElement, isValidElement } from 'react';
import { Text, View } from 'react-native';

import { cn } from '../../lib/cn';
import type { DataRowLabelProps, DataRowListProps, DataRowPartProps } from './data-row.contract';
import {
	DataRowHintSkeleton,
	DataRowIconSkeleton,
	DataRowLabelSkeleton,
	DataRowListSkeleton,
	DataRowMarkPart,
	DataRowRows,
	DataRowSecondarySkeleton,
	DataRowSkeleton,
	DataRowValueSkeleton,
	useDataRowClass,
} from './data-row.skeleton.native';
import { labelSlots } from './data-row.slots';
import {
	dataRowBody,
	dataRowHint,
	dataRowIcon,
	dataRowLabel,
	dataRowLabelColor,
	dataRowLine,
	dataRowNativeList,
	dataRowNativeHintLeading,
	dataRowNativeLeading,
	dataRowNativeTextShrink,
	dataRowSecondary,
	dataRowText,
	dataRowType,
	dataRowValue,
} from './data-row.variants';

// Native has no `dl`: the list and rows are Views, the parts Texts; a screen reader reads each Text in order.
const DataRowList = ({ variant, className, children }: DataRowListProps) => (
	<View className={cn(dataRowNativeList, className)}>
		<DataRowRows variant={variant}>{children}</DataRowRows>
	</View>
);
const DataRowRoot = ({ className, children }: DataRowPartProps) => (
	<View className={useDataRowClass(className)}>{children}</View>
);
// No CSS inheritance on native: the glyph itself gets the 20 px size and the muted colour (an svg that takes className).
const DataRowIcon = ({ className, children }: DataRowPartProps) => (
	<View
		accessibilityElementsHidden
		importantForAccessibility="no-hide-descendants"
		className={cn(dataRowIcon, className)}
	>
		{isValidElement<{ className?: string }>(children)
			? cloneElement(children, {
					className: cn('size-full text-muted-foreground', children.props.className),
				})
			: children}
	</View>
);
/** A small line under the label's text ("paid on 12/03"). */
const DataRowHint = ({ className, children }: DataRowPartProps) => (
	<Text numberOfLines={1} className={cn(dataRowHint, dataRowNativeHintLeading, className)}>
		{children}
	</Text>
);
/** The label: its children sorted by part (see `DataRowLabelProps`); `title` is web-only (no hover on native). */
const DataRowLabel = ({ className, children }: DataRowLabelProps) => {
	const slots = labelSlots(children, { icon: DataRowIcon, mark: DataRowMarkPart, hint: DataRowHint });
	return (
		<View className={cn(dataRowLabel, 'flex-row', className)}>
			{slots.icon}
			<View className={dataRowBody}>
				<View className={cn(dataRowLine, 'flex-row')}>
					<Text
						numberOfLines={1}
						className={cn(dataRowText, dataRowNativeTextShrink, dataRowType, dataRowNativeLeading, dataRowLabelColor)}
					>
						{slots.text}
					</Text>
					{slots.mark}
				</View>
				{slots.hint}
			</View>
		</View>
	);
};
// `tabular-nums` resolves to nothing in react-native-css: the figures' width comes from the style prop.
const tabular = { fontVariant: ['tabular-nums' as const] };
const DataRowSecondary = ({ className, children }: DataRowPartProps) => (
	<Text numberOfLines={1} style={tabular} className={cn(dataRowSecondary, dataRowNativeLeading, className)}>
		{children}
	</Text>
);
const DataRowValue = ({ className, children }: DataRowPartProps) => (
	<Text numberOfLines={1} style={tabular} className={cn(dataRowType, dataRowNativeLeading, dataRowValue, className)}>
		{children}
	</Text>
);

/**
 * A label–value row: `DataRow.List` holds `DataRow`s; each composes `DataRow.Label` (`DataRow.Icon`, the text,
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
