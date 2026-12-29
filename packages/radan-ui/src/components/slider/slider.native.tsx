/* oxlint-disable react-doctor/no-multi-component-file -- compound component: its parts live beside the root (docs/rules/composition.md) */
import { createContext, useContext, useRef, useState } from 'react';
import { AccessibilityInfo, Platform, Text, View } from 'react-native';

import { cn } from '../../lib/cn';
import { useDrag } from '../../lib/drag.native';
import { SliderContext, useSlider } from './slider.context';
import type {
	SliderMarkProps,
	SliderMarksProps,
	SliderNativeOnlyProps,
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
export type SliderNativeProps = Omit<SliderProps, 'aria-labelledby' | 'name'> & SliderNativeOnlyProps;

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
	const set = (next: number) => {
		if (value === undefined) {
			setInner(next);
		}
		onValueChange?.(next);
	};
	return (
		<SliderContext value={{ min, max, format, accessibilityLabel }}>
			<MovingContext
				// react-doctor-disable-next-line react-doctor/jsx-no-constructed-context-values -- the root re-renders for its own value, which is in this one; its children come from the same render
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

type Touch = { nativeEvent: { locationX: number; pageX: number; pageY: number } };

// A finger that moves less than this is a tap; a drag is claimed once it leaves it mostly sideways (the sheet's
// TAP_SLOP, rotated): a vertical swipe that starts on the track stays the scroll view's.
const TAP_SLOP = 4;
// Half the thumb's 44 pt touch target: a finger that lands this close to its centre grabs it.
const THUMB_REACH = 22;

/**
 * `Slider.Track`: the 44 px touch area and the bar. A tap jumps to that value; a sideways drag moves it by step under
 * the finger and, once claimed, is never given up to a scroll view; a vertical swipe is left to the scroll view and
 * changes nothing. A finger landing on the thumb (within 22 pt of its centre) grabs it at once, so its drag keeps
 * following even when it drifts vertically. The cost: a vertical swipe that starts that close to the thumb does not
 * scroll the page (it changes and commits nothing). It is the screen reader's `adjustable`: swipe up / down steps it.
 */
const SliderTrack = ({ className, children }: SliderTrackProps) => {
	const { min, max, format, accessibilityLabel } = useSlider();
	const { value, step, disabled, set, commit, accessibilityLabelledBy } = useMoving();
	const width = useRef(0);
	// Where the finger went down (in the track and on the page), whether its drag is ours, the last value sent.
	const touch = useRef({ x: 0, pageX: 0, pageY: 0, claimed: false, asked: false });
	const last = useRef<number | undefined>(undefined);
	const at = (x: number) => snap(min + (x / (width.current || 1)) * (max - min), min, max, step);
	// Two moves inside the same step send nothing: compared with the last value sent, not the render's (a fast finger
	// moves twice before the next render).
	const emit = (next: number) => {
		if (next !== last.current) {
			last.current = next;
			set(next);
		}
	};
	// A finger that goes down on the thumb (its 44 pt target) takes the touch at once: the thumb is grabbed, and a drag
	// does not depend on a move claim being granted (the sheet's move-claimed drag did nothing on an Android phone,
	// device report D6). Until it leaves the tap slop it changes nothing; a first move that is mostly vertical drops the
	// grab and changes and commits nothing. Elsewhere on the track, a tap or a sideways drag (claimed on the move); a
	// vertical swipe stays the scroll view's.
	const grabbed = useRef(false);
	// A grab whose first move past the slop is mostly vertical: a scroll, handed back to the scroll view.
	const dropped = useRef(false);
	const drag = useDrag({
		// Asked whether it wants the press: the touch reached the track (a parent that captured it, a scroll view
		// dismissing the keyboard, never asks), so its end may be a tap.
		press: ({ nativeEvent: t }) => {
			touch.current.asked = true;
			const fraction = max > min ? (Math.min(max, Math.max(min, value)) - min) / (max - min) : 0;
			dropped.current = false;
			grabbed.current =
				!disabled && t.locationX !== undefined && Math.abs(t.locationX - fraction * width.current) <= THUMB_REACH;
			if (grabbed.current) {
				touch.current = { ...touch.current, x: t.locationX ?? 0, claimed: true };
			}
			return grabbed.current;
		},
		claim: ({ dx, dy }) => {
			const ours = !disabled && Math.abs(dx) > TAP_SLOP && Math.abs(dx) > Math.abs(dy);
			touch.current.claimed = touch.current.claimed || ours;
			return ours;
		},
		move: ({ dx, dy }) => {
			if (dropped.current) {
				return;
			}
			if (grabbed.current) {
				// A grabbed thumb follows only once the finger left the slop (a still press moves nothing); a first move
				// that is mostly vertical is a scroll: the grab is dropped and the scroll view may take the touch.
				if (Math.max(Math.abs(dx), Math.abs(dy)) <= TAP_SLOP) {
					return;
				}
				grabbed.current = false;
				if (Math.abs(dy) > Math.abs(dx)) {
					dropped.current = true;
					touch.current.claimed = false;
					return;
				}
			}
			emit(at(touch.current.x + dx));
		},
		release: ({ dx }) => {
			if (dropped.current || (grabbed.current && Math.abs(dx) <= TAP_SLOP)) {
				grabbed.current = false;
				dropped.current = false;
				return;
			}
			grabbed.current = false;
			const next = at(touch.current.x + dx);
			emit(next);
			commit(next);
		},
		// The OS took a claimed drag away (a system gesture): the value it reached stays, and is committed.
		yieldTouch: () => dropped.current,
		cancel: () => {
			grabbed.current = false;
			dropped.current = false;
			if (touch.current.claimed && last.current !== undefined) {
				commit(last.current);
			}
		},
	});
	// iOS: VoiceOver reads an adjustable's new value itself. Android maps `adjustable` to a SeekBar and skips the
	// announcement when the value comes as text (React Native sends no event then), so each step is announced; the text
	// stays, so the value is read as formatted ("100 %") rather than as a percent of the range.
	const stepBy = (direction: 1 | -1) => {
		const next = snap(value + direction * step, min, max, step);
		last.current = value;
		emit(next);
		commit(next);
		if (Platform.OS !== 'ios') {
			AccessibilityInfo.announceForAccessibility(format(next));
		}
	};
	return (
		<View
			{...drag}
			onTouchStart={({ nativeEvent: t }: Touch) => {
				// `asked` is kept: the responder question may come before or after this raw event; it is cleared when the
				// touch ends or is cancelled.
				touch.current = { ...touch.current, x: t.locationX, pageX: t.pageX, pageY: t.pageY, claimed: grabbed.current };
				last.current = value;
			}}
			// Android: `true` keeps a native scroll view from taking the drag back (Fabric applies the block only at the
			// grant): a thumb drag that drifts vertically keeps following the finger.
			onResponderGrant={() => true}
			onTouchCancel={() => {
				touch.current.asked = false;
			}}
			// A tap (asked for the press, no drag claimed, the finger still): jump there and commit. A swipe the scroll view took ends in
			// `onTouchCancel` (or moved past the slop): nothing changes.
			onTouchEnd={({ nativeEvent: t }: Touch) => {
				const { x, pageX, pageY, claimed, asked } = touch.current;
				touch.current.asked = false;
				if (
					!disabled &&
					asked &&
					!claimed &&
					Math.abs(t.pageX - pageX) <= TAP_SLOP &&
					Math.abs(t.pageY - pageY) <= TAP_SLOP
				) {
					const next = at(x);
					emit(next);
					commit(next);
				}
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
			accessibilityValue={{
				min: Math.round(min),
				max: Math.round(max),
				now: Math.round(Math.min(max, Math.max(min, value))),
				text: format(value),
			}}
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
