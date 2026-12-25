import { cn } from '../../lib/cn';
import { BoneTextLine } from '../bone-text-line/bone-text-line.web';
import { Bone } from '../bone/bone.web';
import type {
	ResponsiveMenuIconSkeletonProps,
	ResponsiveMenuMetaSkeletonProps,
	ResponsiveMenuMetaSkeletonWebOnlyProps,
	ResponsiveMenuOptionSkeletonProps,
	ResponsiveMenuSkeletonPartProps,
} from './responsive-menu.contract';
import { optionLabel, sheetOptionBox } from './responsive-menu.variants';

/** The real option row's box (the sheet's, 52 px) for its bones; wrap a few in a `BoneRegion`. */
export const OptionSkeleton = ({ className, children }: ResponsiveMenuOptionSkeletonProps) => (
	<div className={cn(sheetOptionBox, className)}>{children}</div>
);

/** The 20 px icon. */
export const OptionIconSkeleton = ({ className }: ResponsiveMenuIconSkeletonProps) => (
	<Bone className={cn('size-5 shrink-0 rounded-md', className)} />
);

/** The label's text line, filling the row. */
export const OptionLabelSkeleton = ({ width = 'w-1/2', className }: ResponsiveMenuSkeletonPartProps) => (
	<div className={optionLabel}>
		<BoneTextLine size="md" width={width} className={className} />
	</div>
);

/** The muted note on the right. */
export const OptionMetaSkeleton = ({
	width = 32,
	className,
}: ResponsiveMenuMetaSkeletonProps & ResponsiveMenuMetaSkeletonWebOnlyProps) => (
	<BoneTextLine size="sm" width={width} className={cn('shrink-0', className)} />
);
