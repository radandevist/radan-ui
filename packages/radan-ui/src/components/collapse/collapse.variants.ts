import type { CollapseAxis, CollapseFrom } from './collapse.contract';

// Every class is a static literal: Tailwind (the catalog's `source()`, an app's `@source` on dist/) only generates
// what it can read as a whole string, never one assembled with `${}`. The room takes 240 ms, open and close, with no
// wait (docs/rules/motion.md), on the library's `--ease-enter`; the content ends within 240 ms too. Reduced motion: no
// slide, no blur, and every transition lasts 1 ms.
const ease = '[--collapse-ease:var(--ease-enter,cubic-bezier(0.22,1,0.36,1))]';
const instant = 'motion-reduce:[transition-duration:1ms] motion-reduce:[transition-delay:0ms]';
const still = 'motion-reduce:[transform:none] motion-reduce:[filter:none]';

const roomX = `${ease} grid shrink-0 ${instant}`;
const roomY = `${ease} grid ${instant}`;

/** The room: a grid track going 0fr <-> 1fr, never `width` / `height`. */
export const collapseRoom = (axis: CollapseAxis, from: CollapseFrom, open: boolean) => {
	if (axis === 'y') {
		if (open) {
			return `${roomY} grid-rows-[1fr] mt-0 visible [transition:grid-template-rows_240ms_var(--collapse-ease)_0ms,margin-top_240ms_var(--collapse-ease)_0ms,visibility_0s_linear_0ms]`;
		}
		return `${roomY} grid-rows-[0fr] [margin-top:calc(var(--collapse-gap,16px)*-1)] invisible [transition:grid-template-rows_240ms_var(--collapse-ease)_0ms,margin-top_240ms_var(--collapse-ease)_0ms,visibility_0s_linear_240ms]`;
	}
	if (open) {
		return `${roomX} grid-cols-[1fr] m-0 pointer-events-auto [transition:grid-template-columns_240ms_var(--collapse-ease)_0ms,margin_240ms_var(--collapse-ease)_0ms]`;
	}
	const closed = `${roomX} grid-cols-[0fr] pointer-events-none [transition:grid-template-columns_240ms_var(--collapse-ease)_0ms,margin_240ms_var(--collapse-ease)_0ms]`;
	if (from === 'right') {
		return `${closed} [margin-right:calc(var(--collapse-gap,8px)*-1)]`;
	}
	return `${closed} [margin-left:calc(var(--collapse-gap,8px)*-1)]`;
};

/**
 * The clip: hides the content while the room is narrower; its padding and negative margin keep shadows uncut. It
 * never takes a click (that margin can lie over the control before it): the content takes them back while open.
 */
export const collapseClip = (axis: CollapseAxis, from: CollapseFrom) => {
	if (axis === 'y') {
		return 'pointer-events-none min-h-0 overflow-hidden m-[-12px_-6px_-6px] p-[12px_6px_6px]';
	}
	if (from === 'right') {
		return 'pointer-events-none flex min-w-0 overflow-hidden p-[3px] m-[-3px] justify-end';
	}
	return 'pointer-events-none flex min-w-0 overflow-hidden p-[3px] m-[-3px]';
};

/** The content: fades, slides, shrinks and blurs; on an open it waits 40 ms for the room. */
export const collapseContent = (axis: CollapseAxis, from: CollapseFrom, open: boolean) => {
	if (axis === 'y') {
		if (open) {
			return `pointer-events-auto opacity-100 [transform:none] [transform-origin:top_center] [filter:none] [transition:opacity_120ms_ease_40ms,transform_200ms_var(--collapse-ease)_40ms,filter_120ms_ease_40ms] ${still} ${instant}`;
		}
		return `pointer-events-none opacity-0 [transform:translateY(-10px)_scale(0.97)] [transform-origin:top_center] [filter:blur(6px)] [transition:opacity_120ms_ease_0ms,transform_200ms_var(--collapse-ease)_0ms,filter_120ms_ease_0ms] ${still} ${instant}`;
	}
	if (open) {
		const shown = `pointer-events-auto flex opacity-100 [transform:none] [filter:none] [transition:opacity_120ms_ease_40ms,transform_200ms_var(--collapse-ease)_40ms,filter_120ms_ease_40ms] ${still} ${instant}`;
		// The origin stays set while open, as in ShopKartOS: the close scales toward the edge it came from.
		if (from === 'right') {
			return `${shown} [transform-origin:right_center]`;
		}
		return `${shown} [transform-origin:left_center]`;
	}
	const closed = `pointer-events-none flex opacity-0 [filter:blur(4px)] [transition:opacity_120ms_ease_0ms,transform_200ms_var(--collapse-ease)_0ms,filter_120ms_ease_0ms] ${still} ${instant}`;
	if (from === 'right') {
		return `${closed} [transform:translateX(10px)_scale(0.94)] [transform-origin:right_center]`;
	}
	return `${closed} [transform:translateX(-10px)_scale(0.94)] [transform-origin:left_center]`;
};

// Native (react-native-css): no grid tracks, no transitions, no `filter`. `collapse.native.tsx` animates the room's
// height (`y`) or width (`x`) with React Native's LayoutAnimation between these two static states; the content is
// clipped, not faded. The gap given back is the same `--collapse-gap` variable, with one difference: react-native-css
// reads a zero variable as unset (the 16 / 8 px fallback wins), so on native a zero gap is written `[--collapse-gap:0.01px]`.

/**
 * Native: the room, open (natural size) or closed (no size, the gap given back, clipped). Closed on `x`, `collapse.native.tsx`
 * sets its overflow to `scroll` through `style` (react-native-css drops that value; clipped like `hidden` on both
 * platforms): Yoga then measures the content at its own width instead of the
 * room's 0 px, so the text never wraps a word per line (with `hidden` the invisible room grew hundreds of dp tall and
 * pushed the page away, device report D1) and only the width animates. Once the close has landed (`landed`), the room
 * drops its height too, at once; an open gives it back at once, then animates the width.
 */
export const collapseNativeRoom = (axis: CollapseAxis, from: CollapseFrom, open: boolean, landed = false) => {
	if (axis === 'y') {
		return open ? 'overflow-hidden' : 'h-0 overflow-hidden [margin-top:calc(var(--collapse-gap,16px)*-1)]';
	}
	if (open) {
		return from === 'right' ? 'flex-row justify-end overflow-hidden' : 'flex-row overflow-hidden';
	}
	const closed =
		from === 'right'
			? 'w-0 flex-row justify-end overflow-hidden [margin-right:calc(var(--collapse-gap,8px)*-1)]'
			: 'w-0 flex-row overflow-hidden [margin-left:calc(var(--collapse-gap,8px)*-1)]';
	return landed ? `${closed} h-0` : closed;
};
