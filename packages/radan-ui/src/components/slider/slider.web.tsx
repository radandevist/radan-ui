/* oxlint-disable react-doctor/no-multi-component-file -- compound component: its parts live beside the root (docs/rules/composition.md) */
import { Slider as Base } from '@base-ui/react/slider';

import { cn } from '../../lib/cn';
import { SliderContext, useSlider } from './slider.context';
import type {
	SliderMarkProps,
	SliderMarksProps,
	SliderProps,
	SliderRangeProps,
	SliderThumbProps,
	SliderTrackProps,
} from './slider.contract';
import { percent } from './slider.math';
import { SliderMarksSkeleton, SliderSkeleton } from './slider.skeleton.web';
import {
	sliderBar,
	sliderMark,
	sliderMarkLabel,
	sliderMarks,
	sliderRange,
	sliderRoot,
	sliderThumb,
	sliderTickMajor,
	sliderTickMinor,
	sliderTrack,
} from './slider.variants';

const SliderRoot = ({
	value,
	defaultValue,
	min = 0,
	max = 100,
	step = 1,
	onValueChange,
	onValueCommitted,
	disabled,
	name,
	format = String,
	accessibilityLabel,
	'aria-labelledby': labelledBy,
	className,
	children,
}: SliderProps) => (
	<SliderContext value={{ min, max, format, accessibilityLabel, labelledBy }}>
		<Base.Root<number>
			value={value}
			defaultValue={defaultValue}
			min={min}
			max={max}
			step={step}
			// Page Up / Down move ten steps (Base UI's `largeStep` is a value, not a count).
			largeStep={step * 10}
			disabled={disabled}
			name={name}
			onValueChange={(next) => onValueChange?.(next)}
			onValueCommitted={(next) => onValueCommitted?.(next)}
			data-slot="slider"
			className={cn(sliderRoot, 'data-disabled:opacity-50', className)}
		>
			{children}
		</Base.Root>
	</SliderContext>
);

/** `Slider.Track`: the 44 px touch area (a press jumps there) and the bar inside it. */
const SliderTrack = ({ className, children }: SliderTrackProps) => (
	<Base.Control className={cn(sliderTrack, 'flex touch-none items-center select-none', className)}>
		<Base.Track className={sliderBar}>{children}</Base.Track>
	</Base.Control>
);

/** `Slider.Range`: the filled part. */
const SliderRange = ({ className }: SliderRangeProps) => <Base.Indicator className={cn(sliderRange, className)} />;

/** `Slider.Thumb`: the handle; its hidden range input is what the keyboard and screen readers use. */
const SliderThumb = ({ className }: SliderThumbProps) => {
	const { format, accessibilityLabel, labelledBy } = useSlider();
	return (
		<Base.Thumb
			aria-label={accessibilityLabel}
			aria-labelledby={labelledBy}
			getAriaValueText={(_shown, value) => format(value)}
			className={cn(
				sliderThumb,
				'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-ring data-disabled:cursor-not-allowed',
				className,
			)}
		/>
	);
};

/** `Slider.Marks`: the scale under the track, hidden from screen readers (the value is spoken by the thumb). */
const SliderMarks = ({ className, children }: SliderMarksProps) => (
	<div aria-hidden data-slot="slider-marks" className={cn(sliderMarks, 'pointer-events-none', className)}>
		{children}
	</div>
);

/** `Slider.Mark`: a tick at `value`, taller when `major`, its label (children) under it. */
const SliderMark = ({ value, major, children, className }: SliderMarkProps) => {
	const { min, max } = useSlider();
	return (
		<div
			data-slot="slider-mark"
			style={{ left: `${percent(value, min, max)}%` }}
			className={cn(sliderMark, 'flex flex-col', className)}
		>
			<div className={major ? sliderTickMajor : sliderTickMinor} />
			{children && <span className={cn(sliderMarkLabel, 'tabular-nums')}>{children}</span>}
		</div>
	);
};

export const Slider = Object.assign(SliderRoot, {
	Track: SliderTrack,
	Range: SliderRange,
	Thumb: SliderThumb,
	Marks: Object.assign(SliderMarks, { Skeleton: SliderMarksSkeleton }),
	Mark: SliderMark,
	Skeleton: SliderSkeleton,
});

export type {
	SliderMarkProps,
	SliderMarksProps,
	SliderProps,
	SliderRangeProps,
	SliderSkeletonProps,
	SliderThumbProps,
	SliderTrackProps,
} from './slider.contract';
