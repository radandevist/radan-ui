import type { ReactNode } from 'react';
import { View } from 'react-native';

import { cn } from '../../lib/cn';
import { BoneRegion } from '../bone-region/bone-region.native';
import { BoneTextLine } from '../bone-text-line/bone-text-line.native';
import { Bone } from '../bone/bone.native';
import { TabsVariantContext, useTabsVariant } from './tabs.context';
import type { TabsListSkeletonProps, TabsSkeletonPartProps } from './tabs.contract';
import {
	segmentedBox,
	segmentedList,
	segmentedNativeHeight,
	underlineBox,
	underlineList,
	underlineNativeHeight,
} from './tabs.variants';

/** The bar's own box and look, bones inside; compose `Tabs.Tab.Skeleton`s in it. */
export const TabsListSkeleton = ({ variant = 'underline', label, className, children }: TabsListSkeletonProps) => (
	<TabsVariantContext value={variant}>
		{/* `flex-row gap-*`: BoneRegion stacks its children (`flex-col gap-4`), the bar is one row with the list's gap. */}
		<BoneRegion
			label={label}
			className={cn('flex-row', variant === 'segmented' ? segmentedList : underlineList, className)}
		>
			{children}
		</BoneRegion>
	</TabsVariantContext>
);

/** The real tab's box (same height, padding, gap and border) for its bones. */
export const TabsTabSkeleton = ({ className, children }: { className?: string; children: ReactNode }) => {
	const segmented = useTabsVariant() === 'segmented';
	return (
		<View
			className={cn(
				segmented ? cn(segmentedBox, segmentedNativeHeight) : cn(underlineBox, underlineNativeHeight),
				'flex-row',
				segmented && 'border border-transparent',
				className,
			)}
		>
			{children}
		</View>
	);
};

/** The label bone: a 16 px bar centred in the label's 20 px line box, so swapping in the text moves nothing. */
export const TabsLabelSkeleton = ({ width = 'w-16', className }: TabsSkeletonPartProps) => (
	<View className={cn('h-5 flex-row items-center', className)}>
		<BoneTextLine size="md" width={width} className="w-full" />
	</View>
);

/** The count: the underline's 20 px pill, or the segmented's 12 px text bar in its 16 px line box. */
export const TabsCountSkeleton = ({ width, className }: TabsSkeletonPartProps) =>
	useTabsVariant() === 'segmented' ? (
		<View className={cn('h-4 flex-row items-center', className)}>
			<BoneTextLine size="xs" width={width ?? 'w-3'} className="w-full" />
		</View>
	) : (
		<Bone className={cn('h-5 rounded-3xl', width ?? 'w-8', className)} />
	);
