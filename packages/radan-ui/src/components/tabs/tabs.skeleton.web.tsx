import { cn } from '../../lib/cn';
import { BoneRegion } from '../bone-region/bone-region.web';
import { BoneTextLine } from '../bone-text-line/bone-text-line.web';
import { Bone } from '../bone/bone.web';
import { TabsVariantContext, useTabsVariant } from './tabs.context';
import type {
	TabsCountSkeletonProps,
	TabsLabelSkeletonProps,
	TabsListSkeletonProps,
	TabsTabSkeletonProps,
} from './tabs.contract';
import { segmentedBox, segmentedList, underlineBox, underlineList } from './tabs.variants';

/** The bar's own box and look, bones inside; compose `Tabs.Tab.Skeleton`s in it. */
export const TabsListSkeleton = ({ variant = 'underline', label, className, children }: TabsListSkeletonProps) => (
	<TabsVariantContext value={variant}>
		{/* `flex-row`: BoneRegion stacks its children (`flex-col gap-4`), the bar is one row. */}
		<BoneRegion
			label={label}
			className={cn('flex-row', variant === 'segmented' ? segmentedList : underlineList, className)}
		>
			{children}
		</BoneRegion>
	</TabsVariantContext>
);

/** The real tab's box (same height, padding, gap and text size) for its bones. */
export const TabsTabSkeleton = ({ className, children }: TabsTabSkeletonProps) => (
	<span className={cn(useTabsVariant() === 'segmented' ? segmentedBox : underlineBox, className)}>{children}</span>
);

/** The label bone: a 16 px bar centred in the tab's own line box (`h-lh`), so swapping in the text moves nothing. */
export const TabsLabelSkeleton = ({ width = 'w-16', className }: TabsLabelSkeletonProps) => (
	<span className={cn('flex h-lh items-center', className)}>
		<BoneTextLine size="md" width={width} className="w-full" />
	</span>
);

/** The count: the underline's 20 px pill, or the segmented's text-sized bar in a line box. */
export const TabsCountSkeleton = ({ width, className }: TabsCountSkeletonProps) =>
	useTabsVariant() === 'segmented' ? (
		<span className={cn('flex h-lh items-center text-xs', className)}>
			<BoneTextLine size="xs" width={width ?? 'w-3'} className="w-full" />
		</span>
	) : (
		<Bone className={cn('h-5 rounded-3xl', width ?? 'w-8', className)} />
	);
