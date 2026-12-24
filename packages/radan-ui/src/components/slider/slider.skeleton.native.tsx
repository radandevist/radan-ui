import { View } from 'react-native';

import { cn } from '../../lib/cn';
import { Bone } from '../bone/bone.native';
import type { SliderMarksSkeletonProps, SliderSkeletonProps } from './slider.contract';
import {
	sliderMarks,
	sliderRoot,
	sliderSkeletonBar,
	sliderSkeletonLabels,
	sliderSkeletonThumb,
	sliderTrack,
} from './slider.variants';

/** The slider's silhouette: the same box, the bar's bone with the thumb's at its start; `Slider.Marks.Skeleton` as child. */
export const SliderSkeleton = ({ className, children }: SliderSkeletonProps) => (
	<View className={cn(sliderRoot, className)}>
		<View className={sliderTrack}>
			<View className="relative w-full justify-center">
				<Bone className={sliderSkeletonBar} />
				<Bone className={sliderSkeletonThumb} />
			</View>
		</View>
		{children}
	</View>
);

/** `Slider.Marks.Skeleton`: the scale's box, one line where the labels sit. */
export const SliderMarksSkeleton = ({ className }: SliderMarksSkeletonProps) => (
	<View className={cn(sliderMarks, className)}>
		<Bone className={sliderSkeletonLabels} />
	</View>
);
