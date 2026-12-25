import { Children, isValidElement } from 'react';
import { View } from 'react-native';

import { cn } from '../../lib/cn';
import { BoneRegion } from '../bone-region/bone-region.native';
import { Bone } from '../bone/bone.native';
import type {
	ToastActionSkeletonProps,
	ToastContentSkeletonProps,
	ToastDescriptionSkeletonProps,
	ToastIconSkeletonProps,
	ToastLabelSkeletonProps,
	ToastSkeletonProps,
	ToastTimeSkeletonProps,
	ToastTitleSkeletonProps,
} from './toast.contract';
import {
	toastNativeContent,
	toastNativeDescription,
	toastNativeLabel,
	toastNativeTime,
	toastNativeTitle,
	toastNativeWithAction,
	toastSurface,
} from './toast.variants';

// A text bone sits in a box of the real Text's classes, so its margins, padding and line height (`leading-[…px]`, read
// as the box's height below) are the real ones: swap the text, same line box. The bar is the glyph height of its size.

const Line = ({ type, bar, width, className }: { type: string; bar: string; width: string; className?: string }) => (
	<View className={cn(type, 'flex-row items-center', className)}>
		<Bone className={cn(bar, 'rounded-md', width)} />
	</View>
);

export const ToastIconSkeleton = ({ className }: ToastIconSkeletonProps) => (
	<Bone className={cn('size-10 shrink-0 rounded-xl', className)} />
);
export const ToastContentSkeleton = ({ className, children }: ToastContentSkeletonProps) => (
	<View className={cn(toastNativeContent, className)}>{children}</View>
);
/** The label bone: a 12 px bar in the label's 14.3 px line box. */
export const ToastLabelSkeleton = ({ width = 'w-16', className }: ToastLabelSkeletonProps) => (
	<Line type={cn(toastNativeLabel, 'h-[14.3px]')} bar="h-3" width={width} className={className} />
);
/** The title bone: a 16 px bar in the title's 20.25 px line box. */
export const ToastTitleSkeleton = ({ width = 'w-40', className }: ToastTitleSkeletonProps) => (
	<Line type={cn(toastNativeTitle, 'h-[20.25px]')} bar="h-4" width={width} className={className} />
);
/** The description bone: a 12 px bar in the description's 18.2 px line box. */
export const ToastDescriptionSkeleton = ({ width = 'w-56', className }: ToastDescriptionSkeletonProps) => (
	<Line type={cn(toastNativeDescription, 'h-[18.2px]')} bar="h-3" width={width} className={className} />
);
/** The time bone: a 12 px bar in the corner time's 15.6 px line box. */
export const ToastTimeSkeleton = ({ width = 'w-8', className }: ToastTimeSkeletonProps) => (
	<Line type={cn(toastNativeTime, 'h-[15.6px]')} bar="h-3" width={width} className={className} />
);
/** The chip's box (44 px on a phone) around its bone. */
export const ToastActionSkeleton = ({ width = 'w-16', className }: ToastActionSkeletonProps) => (
	<View className={cn('h-11 shrink-0 self-end', width, className)}>
		<Bone className="size-full rounded-md" />
	</View>
);

/** The real surface with bones inside; without children: icon, label and title. */
export const ToastSkeleton = ({ label, className, children }: ToastSkeletonProps) => {
	const withAction = Children.toArray(children).some(
		(child) => isValidElement(child) && child.type === ToastActionSkeleton,
	);
	return (
		<BoneRegion label={label} className={cn(toastSurface, 'flex-row', withAction && toastNativeWithAction, className)}>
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
};
