import { createContext, useContext, useRef, useState } from 'react';
import { AccessibilityInfo, Platform, Text, View } from 'react-native';

import { cn } from '../../lib/cn';
import { useDrag } from '../../lib/drag.native';
import { SliderContext, useSlider } from './slider.context';
import type {
	SliderMarkProps,
	SliderMarksProps,
	SliderProps,
	SliderRangeProps,
	SliderThumbProps,
	SliderTrackProps,
} from './slider.contract';
import { percent, snap } from './slider.math';
import { SliderMarksSkeleton, SliderSkeleton } from './slider.skeleton.native';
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

/** The shared props; `aria-labelledby` (DOM) is `accessibilityLabelledBy` here, the `nativeID` of a visible label Text (Android). */
export type SliderNativeProps = Omit<SliderProps, 'aria-labelledby' | 'name'> & { accessibilityLabelledBy?: string };

// What the track needs beyond the shared context: the value and how to change it.
type Moving = {
	value: number;
	step: number;
	disabled: boolean;
	set: (value: number) => void;
	commit: (value: number) => void;
	accessibilityLabelledBy?: string;
};
const MovingContext = createContext<Moving | null>(null);
const useMoving = () => {
	const state = useContext(MovingContext);
	if (!state) {
		throw new Error('Slider parts must be inside <Slider>');
	}
	return state;
};

const hidden = { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' } as const;
const tabular = { fontVariant: ['tabular-nums' as const] };

const SliderRoot = ({
	value,
	defaultValue,
	min = 0,
	max = 100,
	step = 1,
	onValueChange,
	onValueCommitted,
	disabled = false,
	format = String,
	accessibilityLabel,
	accessibilityLabelledBy,
	className,
	children,
}: SliderNativeProps) => {
	const [inner, setInner] = useState(() => snap(defaultValue ?? min, min, max, step));
	const current = value ?? inner;
	// Two moves inside the same step change nothing.
	const set = (next: number) => {
		if (next === current) {
			return;
		}
		if (value === undefined) {
			setInner(next);
		}
		onValueChange?.(next);
	};
	return (
		<SliderContext value={{ min, max, format, accessibilityLabel }}>
			<MovingContext
				value={{
					value: current,
					step,
					disabled,
					set,
					commit: (next) => onValueCommitted?.(next),
					accessibilityLabelledBy,
				}}
			>
				<View className={cn(sliderRoot, disabled && 'opacity-50', className)}>{children}</View>
			</MovingContext>
		</SliderContext>
	);
};

type Grant = { nativeEvent: { locationX: number } };

/**
 * `Slider.Track`: the 44 px touch area and the bar. It takes the touch at once: a tap jumps there, a drag moves the
 * value by step under the finger (not given up to a scroll view). It is the screen reader's `adjustable`: swipe up /
 * down steps it.
 */
const SliderTrack = ({ className, children }: SliderTrackProps) => {
	const { min, max, format, accessibilityLabel } = useSlider();
	const { value, step, disabled, set, commit, accessibilityLabelledBy } = useMoving();
	const width = useRef(0);
	const start = useRef(0);
	const at = (x: number) => snap(min + (x / (width.current || 1)) * (max - min), min, max, step);
	const drag = useDrag({
		press: () => !disabled,
		claim: () => !disabled,
		move: ({ dx }) => set(at(start.current + dx)),
		release: ({ dx }) => {
			const next = at(start.current + dx);
			set(next);
			commit(next);
		},
		cancel: () => commit(value),
	});
	// iOS: VoiceOver reads an adjustable's new value itself. Android maps `adjustable` to a SeekBar and skips the
	// announcement when the value comes as text (React Native sends no event then), so each step is announced; the text
	// stays, so the value is read as formatted ("100 %") rather than as a percent of the range.
	const stepBy = (direction: 1 | -1) => {
		const next = snap(value + direction * step, min, max, step);
		set(next);
		commit(next);
		if (Platform.OS !== 'ios') {
			AccessibilityInfo.announceForAccessibility(format(next));
		}
	};
	return (
		<View
			{...drag}
			onResponderGrant={({ nativeEvent }: Grant) => {
				start.current = nativeEvent.locationX;
				set(at(nativeEvent.locationX));
			}}
			onLayout={(event) => {
				width.current = event.nativeEvent.layout.width;
			}}
			// The touch's x is the track's own: the bar, range and thumb inside never take it.
			pointerEvents="box-only"
			accessible
			accessibilityRole="adjustable"
			accessibilityLabel={accessibilityLabel}
			accessibilityLabelledBy={accessibilityLabelledBy}
			accessibilityState={{ disabled }}
			// Android reads min / max / now as whole numbers (its RangeInfo); the text is what is spoken.
			accessibilityValue={{ min: Math.round(min), max: Math.round(max), now: Math.round(value), text: format(value) }}
			accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
			onAccessibilityAction={(event) => {
				const name = event.nativeEvent.actionName;
				if (!disabled && (name === 'increment' || name === 'decrement')) {
					stepBy(name === 'increment' ? 1 : -1);
				}
			}}
			className={cn(sliderTrack, className)}
		>
			<View className={sliderBar}>{children}</View>
		</View>
	);
};

/** `Slider.Range`: the filled part, from the start of the bar to the value. */
const SliderRange = ({ className }: SliderRangeProps) => {
	const { min, max } = useSlider();
	const { value } = useMoving();
	return <View style={{ width: `${percent(value, min, max)}%` }} className={cn(sliderRange, className)} />;
};

/** `Slider.Thumb`: the handle, centred on the value (it follows the finger step by step, no animation to reduce). */
const SliderThumb = ({ className }: SliderThumbProps) => {
	const { min, max } = useSlider();
	const { value } = useMoving();
	return (
		<View
			style={{ left: `${percent(value, min, max)}%` }}
			className={cn(sliderThumb, 'absolute top-1/2 -mt-3 -ml-3', className)}
		/>
	);
};

/** `Slider.Marks`: the scale under the track, hidden from screen readers (the track speaks the value). */
const SliderMarks = ({ className, children }: SliderMarksProps) => (
	<View {...hidden} pointerEvents="none" className={cn(sliderMarks, className)}>
		{children}
	</View>
);

/** `Slider.Mark`: a tick at `value`, taller when `major`, its label (children) under it. */
const SliderMark = ({ value, major, children, className }: SliderMarkProps) => {
	const { min, max } = useSlider();
	return (
		<View style={{ left: `${percent(value, min, max)}%` }} className={cn(sliderMark, className)}>
			<View className={major ? sliderTickMajor : sliderTickMinor} />
			{children && (
				<Text numberOfLines={1} style={tabular} className={sliderMarkLabel}>
					{children}
				</Text>
			)}
		</View>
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
