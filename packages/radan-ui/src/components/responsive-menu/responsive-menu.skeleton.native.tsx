import { View } from 'react-native';

import { cn } from '../../lib/cn';
import { BoneTextLine } from '../bone-text-line/bone-text-line.native';
import { Bone } from '../bone/bone.native';
import type {
	ResponsiveMenuIconSkeletonProps,
	ResponsiveMenuMetaSkeletonNativeOnlyProps,
	ResponsiveMenuMetaSkeletonProps,
	ResponsiveMenuOptionSkeletonProps,
	ResponsiveMenuSkeletonPartProps,
} from './responsive-menu.contract';
import { optionNativeIcon, sheetOptionBox } from './responsive-menu.variants';

/** The real option row's box (52 px, 14 px gap, 16 px sides) for its bones; wrap a few in a `BoneRegion`. */
export const OptionSkeleton = ({ className, children }: ResponsiveMenuOptionSkeletonProps) => (
	<View className={cn(sheetOptionBox, 'flex-row', className)}>{children}</View>
);

/** The 20 px icon. */
export const OptionIconSkeleton = ({ className }: ResponsiveMenuIconSkeletonProps) => (
	<Bone className={cn(optionNativeIcon, 'rounded-md', className)} />
);

/** The label's 15 px text line in its 20 px line box, filling the row. */
export const OptionLabelSkeleton = ({ width = 'w-1/2', className }: ResponsiveMenuSkeletonPartProps) => (
	<View className="min-w-0 flex-1">
		<BoneTextLine size="md" width={width} className={className} />
	</View>
);

/**
 * The muted note on the right, 12 px from the label as the real meta. `width` is a width class (`w-8`, `w-[40px]`): a
 * native bone takes no inline style (the web's takes a number of px).
 */
export const OptionMetaSkeleton = ({
	width = 'w-8',
	className,
}: ResponsiveMenuMetaSkeletonProps & ResponsiveMenuMetaSkeletonNativeOnlyProps) => (
	<View className="shrink-0 pl-3">
		<BoneTextLine size="sm" width={width} className={className} />
	</View>
);
