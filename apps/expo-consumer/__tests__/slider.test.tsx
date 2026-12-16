import { readFileSync } from 'node:fs';

import { Slider } from '@radandevist/radan-ui/slider';
import { act, render, screen } from '@testing-library/react-native';
import { useState } from 'react';
import { AccessibilityInfo, LayoutAnimation, Platform, View } from 'react-native';
import { registerCSS } from 'react-native-css/jest';

const css = readFileSync('node_modules/.cache/tailwind-out.css', 'utf8');
beforeEach(() => {
	registerCSS(css, { inlineVariables: false, inlineRem: 16 });
});

type Host = { props: Record<string, unknown>; children: (Host | string)[] };
const flat = (style: unknown) => Object.assign({}, ...[style].flat(Infinity).filter(Boolean));
const styleOf = (node: unknown) => flat((node as Host).props.style);
const kids = (node: unknown) => (node as Host).children.filter((child): child is Host => typeof child !== 'string');

const pct = (n: number) => `${n} %`;
type Props = Partial<Parameters<typeof Slider>[0]>;
const Margin = ({ value: start, onValueChange, ...props }: Props & { value?: number }) => {
	const [value, setValue] = useState(start ?? 100);
	return (
		<Slider
			accessibilityLabel="Marge"
			min={0}
			max={150}
			step={5}
			format={pct}
			value={value}
			onValueChange={(n) => {
				setValue(n);
				onValueChange?.(n);
			}}
			{...props}
		>
			<Slider.Track>
				<Slider.Range />
				<Slider.Thumb />
			</Slider.Track>
			<Slider.Marks>
				<Slider.Mark value={0} major>
					0
				</Slider.Mark>
				<Slider.Mark value={10} />
				<Slider.Mark value={75} major>
					75
				</Slider.Mark>
			</Slider.Marks>
		</Slider>
	);
};

const track = () => screen.getByRole('adjustable');
const handlers = () => track().props as Record<string, (event?: unknown) => unknown>;
const bar = () => kids(track())[0];
const range = () => kids(bar())[0];
const thumb = () => kids(bar())[1];
// The track measured 300 pt wide: 2 pt per percent of 0..150 (1 step of 5 = 10 pt).
const measure = async () => {
	await act(async () => handlers().onLayout?.({ nativeEvent: { layout: { x: 0, y: 0, width: 300, height: 44 } } }));
};
// Called as the screen reader does (fireEvent would first ask the touch handlers, without an event).
const step = async (actionName: string) => {
	await act(async () => handlers().onAccessibilityAction?.({ nativeEvent: { actionName } }));
};
const at = (x: number, t: number, y = 0) => ({ nativeEvent: { pageX: x, pageY: y, timestamp: t, locationX: x } });

// A finger on the track, delivered as React Native's responder system does: raw touch events always; the move asks
// `onMoveShouldSetResponder` until the track claims, then it is granted and gets `onResponderMove`.
const finger = (x: number) => {
	const on = handlers();
	let ours = false;
	on.onTouchStart?.(at(x, 0));
	const taken = on.onStartShouldSetResponder?.(at(x, 0));
	return {
		taken,
		claimed: () => ours,
		move: async (mx: number, t: number, y = 0) => {
			if (!ours && on.onMoveShouldSetResponder?.(at(mx, t, y))) {
				ours = true;
				expect(on.onResponderGrant?.()).toBe(true); // Android: no native scroll view takes it back
			}
			if (ours) {
				await act(async () => on.onResponderMove?.(at(mx, t, y)));
			}
		},
		lift: async (mx: number, t: number, y = 0) => {
			if (ours) {
				await act(async () => on.onResponderRelease?.(at(mx, t, y)));
			}
			await act(async () => on.onTouchEnd?.(at(mx, t, y)));
		},
		// The scroll view took the touch: React Native ends it with a cancel (and a terminate, if it was ours).
		stolen: async () => {
			if (ours) {
				await act(async () => on.onResponderTerminate?.());
			}
			await act(async () => on.onTouchCancel?.());
		},
	};
};

test('a 44 pt touch area around the 6 pt bar; the range and the 24 pt thumb sit at the value; the root keeps 16 pt each side', async () => {
	await render(<Margin value={75} />);
	expect(styleOf(track())).toMatchObject({ height: 44, justifyContent: 'center' });
	expect(track().props.pointerEvents).toBe('box-only');
	expect(styleOf(bar())).toMatchObject({ height: 6, borderRadius: expect.any(Number) });
	expect(styleOf(range())).toMatchObject({ width: '50%' });
	expect(styleOf(thumb())).toMatchObject({ left: '50%', width: 24, height: 24, position: 'absolute', marginLeft: -12 });
	expect(styleOf(track().parent)).toMatchObject({ paddingInline: 16 });
});

test('a tap (finger still, no drag claimed) jumps to that value on lift, on the step grid, and commits once', async () => {
	const onValueChange = jest.fn();
	const onValueCommitted = jest.fn();
	await render(<Margin onValueChange={onValueChange} onValueCommitted={onValueCommitted} />);
	await measure();
	const tap = finger(62); // 62 pt = 31 % -> 30 on the 5-grid
	expect(tap.taken).toBe(false); // the press is not taken: a scroll view may still get the swipe
	expect(onValueChange).not.toHaveBeenCalled(); // nothing on touch down
	await tap.move(64, 10, 3); // inside the slop: still a tap
	expect(tap.claimed()).toBe(false);
	await tap.lift(64, 80, 3);
	expect(onValueChange).toHaveBeenCalledTimes(1);
	expect(onValueChange).toHaveBeenLastCalledWith(30);
	expect(onValueCommitted).toHaveBeenCalledTimes(1);
	expect(onValueCommitted).toHaveBeenLastCalledWith(30);
	expect(styleOf(thumb())).toMatchObject({ left: '20%' });
});

test('a tap a parent took (a scroll view dismissing the keyboard captures it) does not jump: the track was never asked', async () => {
	const onValueChange = jest.fn();
	const onValueCommitted = jest.fn();
	await render(<Margin onValueChange={onValueChange} onValueCommitted={onValueCommitted} />);
	await measure();
	const on = handlers();
	// The raw touch events still reach the track; the responder question never does.
	await act(async () => on.onTouchStart?.(at(62, 0)));
	await act(async () => on.onTouchEnd?.(at(62, 80)));
	expect(onValueChange).not.toHaveBeenCalled();
	expect(onValueCommitted).not.toHaveBeenCalled();
	// The next tap that does reach it jumps again (the flag does not leak from one touch to the next either way).
	await finger(62).lift(62, 200);
	expect(onValueCommitted.mock.calls).toEqual([[30]]);
	await act(async () => on.onTouchStart?.(at(150, 300)));
	await act(async () => on.onTouchEnd?.(at(150, 380)));
	expect(onValueCommitted.mock.calls).toEqual([[30]]);
});

test('a vertical swipe starting on the track is not claimed: the scroll view takes it, nothing changes or commits', async () => {
	const onValueChange = jest.fn();
	const onValueCommitted = jest.fn();
	await render(<Margin onValueChange={onValueChange} onValueCommitted={onValueCommitted} />);
	await measure();
	const swipe = finger(62);
	await swipe.move(63, 10, 8);
	await swipe.move(66, 20, 30);
	expect(swipe.claimed()).toBe(false);
	await swipe.stolen();
	// Lifted without a cancel (moved past the slop): still not a tap.
	const other = finger(62);
	await other.move(62, 10, 30);
	await other.lift(62, 20, 30);
	expect(onValueChange).not.toHaveBeenCalled();
	expect(onValueCommitted).not.toHaveBeenCalled();
});

test('a drag moves the value step by step under the finger (never off the grid, clamped), commits once on lift', async () => {
	const onValueChange = jest.fn();
	const onValueCommitted = jest.fn();
	await render(<Margin value={120} onValueChange={onValueChange} onValueCommitted={onValueCommitted} />);
	await measure();
	// A track drag: the finger lands away from the thumb (120 of 0..150 sits at 240 pt).
	const drag = finger(100);
	await drag.move(104, 10); // +4 pt: inside the slop, not claimed
	expect(drag.claimed()).toBe(false);
	await drag.move(106, 20); // +6 pt sideways: claimed; 53 -> 55
	expect(drag.claimed()).toBe(true);
	expect(onValueChange).toHaveBeenLastCalledWith(55);
	await drag.move(147, 30); // 73.5 -> 75
	expect(onValueChange).toHaveBeenLastCalledWith(75);
	await drag.move(900, 40); // past the end: max
	expect(onValueChange).toHaveBeenLastCalledWith(150);
	expect(onValueChange.mock.calls.every(([n]) => n % 5 === 0)).toBe(true);
	expect(onValueCommitted).not.toHaveBeenCalled();
	await drag.lift(900, 50);
	expect(onValueCommitted).toHaveBeenCalledTimes(1); // the release, not the touch end as well
	expect(onValueCommitted).toHaveBeenLastCalledWith(150);
	expect(handlers().onResponderTerminationRequest?.()).toBe(false);
});

test('a claimed drag drifting vertically keeps control; two moves inside one step send one change', async () => {
	const onValueChange = jest.fn();
	await render(<Margin value={120} onValueChange={onValueChange} />);
	await measure();
	// A track drag: the finger lands away from the thumb (120 of 0..150 sits at 240 pt).
	const drag = finger(100);
	await drag.move(110, 10); // sideways: claimed, 55
	await drag.move(111, 12); // 55.5 -> 55 again, before any re-render: not sent twice
	expect(onValueChange.mock.calls).toEqual([[55]]);
	await drag.move(130, 20, 60); // now mostly vertical: still ours
	expect(onValueChange).toHaveBeenLastCalledWith(65);
	expect(handlers().onResponderTerminationRequest?.()).toBe(false); // the scroll view is refused
	await drag.lift(130, 30, 60);
});

test('a claimed drag taken away by the OS keeps the value it reached and commits it once; no tap follows', async () => {
	const onValueChange = jest.fn();
	const onValueCommitted = jest.fn();
	await render(<Margin value={120} onValueChange={onValueChange} onValueCommitted={onValueCommitted} />);
	await measure();
	// A track drag: the finger lands away from the thumb (120 of 0..150 sits at 240 pt).
	const drag = finger(100);
	await drag.move(120, 10);
	await drag.stolen();
	expect(onValueChange.mock.calls).toEqual([[60]]);
	expect(onValueCommitted.mock.calls).toEqual([[60]]);
});

test('uncontrolled: defaultValue, then the slider keeps its own value', async () => {
	await render(
		<Slider defaultValue={40} accessibilityLabel="Volume">
			<Slider.Track>
				<Slider.Range />
				<Slider.Thumb />
			</Slider.Track>
		</Slider>,
	);
	expect(track().props.accessibilityValue).toEqual({ min: 0, max: 100, now: 40, text: '40' });
	await step('increment');
	expect(track().props.accessibilityValue).toMatchObject({ now: 41 });
});

test('disabled: no touch taken, steps ignored, dimmed, said disabled', async () => {
	const onValueChange = jest.fn();
	await render(<Margin disabled onValueChange={onValueChange} />);
	const tap = finger(10);
	await tap.move(40, 10); // sideways, past the slop: still not claimed
	expect(tap.claimed()).toBe(false);
	await tap.lift(40, 20);
	const still = finger(30);
	await still.lift(30, 10);
	await step('increment');
	expect(onValueChange).not.toHaveBeenCalled();
	expect(track().props.accessibilityState).toEqual({ disabled: true });
	expect(styleOf(track().parent).opacity).toBe(0.5);
});

test('iOS: an adjustable named, with min / max / now and the formatted text; VoiceOver steps it and reads it itself', async () => {
	const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => undefined);
	const onValueCommitted = jest.fn();
	await render(<Margin onValueCommitted={onValueCommitted} />);
	expect(track().props.accessibilityLabel).toBe('Marge');
	expect(track().props.accessible).toBe(true);
	expect(track().props.accessibilityValue).toEqual({ min: 0, max: 150, now: 100, text: '100 %' });
	expect(track().props.accessibilityActions).toEqual([{ name: 'increment' }, { name: 'decrement' }]);
	await step('increment');
	expect(track().props.accessibilityValue).toMatchObject({ now: 105, text: '105 %' });
	expect(onValueCommitted).toHaveBeenLastCalledWith(105);
	expect(announce).not.toHaveBeenCalled();
	announce.mockRestore();
});

test('Android: the same adjustable (a SeekBar), each step announced as formatted, since TalkBack skips a value given as text', async () => {
	const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => undefined);
	const before = Platform.OS;
	Platform.OS = 'android';
	try {
		await render(<Margin value={150} />);
		expect(track().props.accessibilityRole).toBe('adjustable');
		expect(track().props.accessibilityValue).toEqual({ min: 0, max: 150, now: 150, text: '150 %' });
		await step('increment'); // at max: stays
		expect(announce).toHaveBeenLastCalledWith('150 %');
		await step('decrement');
		expect(announce).toHaveBeenLastCalledWith('145 %');
	} finally {
		Platform.OS = before;
		announce.mockRestore();
	}
});

test('a value outside min..max (controlled) reads a now clamped to the range (Android drops RangeInfo otherwise)', async () => {
	await render(<Margin value={180} />);
	expect(track().props.accessibilityValue).toEqual({ min: 0, max: 150, now: 150, text: '180 %' });
});

test('labelled by a visible Text (accessibilityLabelledBy), as the web aria-labelledby', async () => {
	await render(<Margin accessibilityLabel={undefined} accessibilityLabelledBy="lbl" />);
	expect(track().props.accessibilityLabelledBy).toBe('lbl');
});

test('reduced motion: nothing animates, the thumb lands under the finger at once either way', async () => {
	const layout = jest.spyOn(LayoutAnimation, 'configureNext');
	for (const reduced of [false, true]) {
		jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(reduced);
		await render(<Margin value={0} />);
		await measure();
		await finger(150).lift(150, 10);
		expect(styleOf(thumb())).toMatchObject({ left: '50%' });
		expect(typeof styleOf(thumb()).left).toBe('string'); // a plain style, no Animated value
	}
	expect(layout).not.toHaveBeenCalled();
	layout.mockRestore();
});

test('marks: hidden from screen readers, each at its percent, major taller, labels 12 pt muted with tabular figures', async () => {
	await render(<Margin />);
	const marks = track().parent ? kids(track().parent)[1] : undefined;
	expect(marks?.props.accessibilityElementsHidden).toBe(true);
	expect(marks?.props.importantForAccessibility).toBe('no-hide-descendants');
	expect(marks?.props.pointerEvents).toBe('none');
	expect(styleOf(marks)).toMatchObject({ height: 28, marginTop: -8 });
	const [zero, ten, mid] = kids(marks);
	expect(styleOf(zero)).toMatchObject({ left: '0%', width: 32, marginLeft: -16, position: 'absolute' });
	expect(styleOf(mid)).toMatchObject({ left: '50%' });
	expect(styleOf(kids(zero)[0])).toMatchObject({ height: 10, width: 2 });
	expect(styleOf(kids(ten)[0])).toMatchObject({ height: 6, width: 1 });
	expect(kids(ten)).toHaveLength(1);
	expect(styleOf(screen.getByText('75', { includeHiddenElements: true }))).toMatchObject({
		fontSize: 12,
		fontVariant: ['tabular-nums'],
	});
});

test('skeleton: the same box (16 pt sides, 44 pt track), the bar and thumb bones, the marks box', async () => {
	await render(
		<View testID="sk">
			<Slider.Skeleton>
				<Slider.Marks.Skeleton />
			</Slider.Skeleton>
		</View>,
	);
	const root = kids(screen.getByTestId('sk'))[0];
	expect(styleOf(root)).toMatchObject({ paddingInline: 16 });
	const [trackBox, marksBox] = kids(root);
	expect(styleOf(trackBox)).toMatchObject({ height: 44 });
	const [barBone, thumbBone] = kids(kids(trackBox)[0]);
	expect(styleOf(barBone)).toMatchObject({ height: 6 });
	expect(styleOf(thumbBone)).toMatchObject({ width: 24, height: 24 });
	expect(barBone?.props.accessibilityElementsHidden).toBe(true);
	expect(styleOf(marksBox)).toMatchObject({ height: 28, marginTop: -8 });
});

// Device report D6 (not yet re-checked on the phone): a move-claimed drag did nothing in the Sheet on an Android phone.
// A finger landing on the thumb (its 44 pt target) takes the touch at the down; elsewhere the move claim stays, so a
// vertical swipe on the track still scrolls.
test('a finger on the thumb grabs it at the down: a still press changes nothing, a drag moves it; off the thumb, no grab', async () => {
	const onValueChange = jest.fn();
	const onValueCommitted = jest.fn();
	await render(<Margin value={50} onValueChange={onValueChange} onValueCommitted={onValueCommitted} />);
	await measure();
	const on = handlers();
	// The thumb sits at 100 pt (50 of 0..150 on 300 pt): 120 is inside its reach, 130 outside.
	expect(on.onStartShouldSetResponder?.(at(130, 0))).toBe(false);
	await act(async () => on.onTouchCancel?.());
	on.onTouchStart?.(at(118, 0));
	expect(on.onStartShouldSetResponder?.(at(118, 0))).toBe(true);
	await act(async () => on.onResponderMove?.(at(121, 10))); // inside the slop: nothing
	await act(async () => on.onResponderRelease?.(at(121, 20)));
	await act(async () => on.onTouchEnd?.(at(121, 20))); // not a tap either
	expect(onValueChange).not.toHaveBeenCalled();
	expect(onValueCommitted).not.toHaveBeenCalled();
	on.onTouchStart?.(at(100, 100));
	expect(on.onStartShouldSetResponder?.(at(100, 100))).toBe(true);
	await act(async () => on.onResponderMove?.(at(130, 110))); // 50 + 15 -> 65
	await act(async () => on.onResponderRelease?.(at(130, 120)));
	await act(async () => on.onTouchEnd?.(at(130, 120)));
	expect(onValueChange).toHaveBeenLastCalledWith(65);
	expect(onValueCommitted).toHaveBeenCalledTimes(1);
	expect(onValueCommitted).toHaveBeenCalledWith(65);
});

// Review rounds 2-3: a thumb grab always blocks the native scroll view (Fabric applies the block only at the grant), so a
// thumb drag drifting vertically keeps following. A first move that is mostly vertical changes and commits nothing (the
// cost, documented: a vertical swipe that starts on the thumb does not scroll).
test('a thumb grab blocks the scroll view: a sideways drag drifting vertically keeps following to the release', async () => {
	const onValueChange = jest.fn();
	const onValueCommitted = jest.fn();
	await render(<Margin value={50} onValueChange={onValueChange} onValueCommitted={onValueCommitted} />);
	await measure();
	const on = handlers();
	on.onTouchStart?.(at(100, 0));
	expect(on.onStartShouldSetResponder?.(at(100, 0))).toBe(true);
	expect(on.onResponderGrant?.()).toBe(true);
	await act(async () => on.onResponderMove?.(at(110, 10))); // sideways: 55
	await act(async () => on.onResponderMove?.(at(120, 20, 8))); // drifting 8 pt down: still ours, 60
	await act(async () => on.onResponderMove?.(at(130, 30, 30))); // now mostly vertical: still follows, 65
	expect(on.onResponderTerminationRequest?.()).toBe(false);
	await act(async () => on.onResponderRelease?.(at(130, 40, 30)));
	await act(async () => on.onTouchEnd?.(at(130, 40, 30)));
	expect(onValueChange).toHaveBeenLastCalledWith(65);
	expect(onValueCommitted.mock.calls).toEqual([[65]]);
});

test('a first move mostly vertical from the thumb changes and commits nothing', async () => {
	const onValueChange = jest.fn();
	const onValueCommitted = jest.fn();
	await render(<Margin value={50} onValueChange={onValueChange} onValueCommitted={onValueCommitted} />);
	await measure();
	const on = handlers();
	on.onTouchStart?.(at(100, 0));
	expect(on.onStartShouldSetResponder?.(at(100, 0))).toBe(true);
	expect(on.onResponderGrant?.()).toBe(true);
	await act(async () => on.onResponderMove?.(at(103, 10, 20))); // mostly vertical, past the slop: dropped
	await act(async () => on.onResponderMove?.(at(140, 20, 60))); // nothing follows
	await act(async () => on.onResponderRelease?.(at(140, 30, 60)));
	await act(async () => on.onTouchEnd?.(at(140, 30, 60)));
	expect(onValueChange).not.toHaveBeenCalled();
	expect(onValueCommitted).not.toHaveBeenCalled();
});
