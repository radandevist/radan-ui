import { cn } from '../../lib/cn';
import { BoneTextLine } from '../bone-text-line/bone-text-line.web';
import { BoneRegion } from '../bone-region/bone-region.web';
import { Bone } from '../bone/bone.web';
import type { ToastPartProps, ToastSkeletonProps } from './toast.contract';
import { toastContent, toastDescription, toastLabel, toastRoot, toastTime, toastTitle } from './toast.variants';

// A text bone is a `BoneTextLine` whose line box takes the real part's typography and `h-lh`: swap the text, same line box.
type Width = { width?: string; className?: string };

export const ToastIconSkeleton = ({ className }: { className?: string }) => (
	<Bone className={cn('size-10 shrink-0 rounded-xl', className)} />
);
export const ToastContentSkeleton = ({ className, children }: ToastPartProps) => (
	<div className={cn(toastContent, className)}>{children}</div>
);
/** The label bone: a 12 px bar centred in the label's own line box, so stacked lines keep their gap. */
export const ToastLabelSkeleton = ({ width = 'w-16', className }: Width) => (
	<BoneTextLine size="xs" width={width} className={cn(toastLabel, 'flex h-lh', className)} />
);
/** The title bone: a 16 px bar centred in the title's line box. */
export const ToastTitleSkeleton = ({ width = 'w-40', className }: Width) => (
	<BoneTextLine size="md" width={width} className={cn(toastTitle, 'h-lh', className)} />
);
/** The description bone: a 12 px bar centred in the description's line box. */
export const ToastDescriptionSkeleton = ({ width = 'w-56', className }: Width) => (
	<BoneTextLine size="xs" width={width} className={cn(toastDescription, 'h-lh', className)} />
);
/** The time bone: a 12 px bar in the corner time's line box. */
export const ToastTimeSkeleton = ({ width = 'w-8', className }: Width) => (
	<BoneTextLine size="xs" width={width} className={cn(toastTime, 'h-lh', className)} />
);
/** The chip's box (a 32 px chip, 44 px on a phone) around its bone. */
export const ToastActionSkeleton = ({ width = 'w-16', className }: Width) => (
	<div data-toast-action className={cn('flex h-8 shrink-0 self-end max-md:h-11', width, className)}>
		<Bone className="size-full rounded-md" />
	</div>
);

/** The real surface with bones inside; without children: icon, label and title. */
export const ToastSkeleton = ({ label, className, children }: ToastSkeletonProps) => (
	<BoneRegion label={label} className={cn(toastRoot, 'flex-row', className)}>
		{children ?? (
			<>
				<ToastIconSkeleton />
				<ToastContentSkeleton>
					<ToastLabelSkeleton />
					<ToastTitleSkeleton />
				</ToastContentSkeleton>
			</>
		)}
	</BoneRegion>
);
