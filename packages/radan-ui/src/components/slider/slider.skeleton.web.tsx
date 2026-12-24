import { cn } from '../../lib/cn';
import { Bone } from '../bone/bone.web';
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
	<div className={cn(sliderRoot, className)}>
		<div className={cn(sliderTrack, 'flex items-center')}>
			<div className="relative flex w-full items-center">
				<Bone className={sliderSkeletonBar} />
				<Bone className={sliderSkeletonThumb} />
			</div>
		</div>
		{children}
	</div>
);

/** `Slider.Marks.Skeleton`: the scale's box, one line where the labels sit. */
export const SliderMarksSkeleton = ({ className }: SliderMarksSkeletonProps) => (
	<div className={cn(sliderMarks, className)}>
		<Bone className={sliderSkeletonLabels} />
	</div>
);
