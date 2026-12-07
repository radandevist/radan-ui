import { cn } from '../../lib/cn';
import { BoneLine } from '../bone-line/bone-line.web';
import { BoneRegion } from '../bone-region/bone-region.web';
import { Bone } from '../bone/bone.web';
import { TabsVariantContext, useTabsVariant } from './tabs.context';
import type { TabsListSkeletonProps, TabsSkeletonPartProps } from './tabs.contract';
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
export const TabsTabSkeleton = ({ className, children }: { className?: string; children: React.ReactNode }) => (
	<span className={cn(useTabsVariant() === 'segmented' ? segmentedBox : underlineBox, className)}>{children}</span>
);

/** The label bone: a 16 px bar centred in the tab's own line box (`h-lh`), so swapping in the text moves nothing. */
export const TabsLabelSkeleton = ({ width = 'w-16', className }: TabsSkeletonPartProps) => (
	<span className={cn('flex h-lh items-center', className)}>
		<BoneLine size="sm" width={width} />
	</span>
);

/** The count: the underline's 20 px pill, or the segmented's text-sized bar in a line box. */
export const TabsCountSkeleton = ({ width, className }: TabsSkeletonPartProps) =>
	useTabsVariant() === 'segmented' ? (
		<span className={cn('flex h-lh items-center text-xs', className)}>
			<BoneLine size="xs" width={width ?? 'w-3'} />
		</span>
	) : (
		<Bone className={cn('h-5 rounded-3xl', width ?? 'w-8', className)} />
	);
