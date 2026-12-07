import type { CollapseAxis, CollapseFrom } from './collapse.contract';

// Literal strings, because Tailwind only generates what it can read in the source. Durations, delays and curve are
// ShopKartOS's `collapse-motion.css`, verbatim. Reduced motion: no slide, no blur, and every transition lasts 1 ms.
const ease = '[--collapse-ease:cubic-bezier(0.32,0.72,0,1)]';
const instant = 'motion-reduce:[transition-duration:1ms] motion-reduce:[transition-delay:0ms]';
const still = 'motion-reduce:[transform:none] motion-reduce:[filter:none]';

const t = (property: string, ms: number, delay: number) => `${property}_${ms}ms_var(--collapse-ease)_${delay}ms`;

/** The room: a grid track going 0fr <-> 1fr, never `width` / `height`. */
export const collapseRoom = (axis: CollapseAxis, from: CollapseFrom, open: boolean) => {
	if (axis === 'x') {
		const gap = 'var(--collapse-gap,8px)';
		const closedMargin = `[margin-${from === 'right' ? 'right' : 'left'}:calc(${gap}*-1)]`;
		const margin = open ? 'm-0' : closedMargin;
		return [
			`${ease} grid shrink-0`,
			open ? 'grid-cols-[1fr] pointer-events-auto' : 'grid-cols-[0fr] pointer-events-none',
			margin,
			`[transition:${t('grid-template-columns', 340, open ? 0 : 120)},${t('margin', 340, open ? 0 : 120)}]`,
			instant,
		].join(' ');
	}
	return [
		`${ease} grid`,
		open ? 'grid-rows-[1fr] mt-0 visible' : 'grid-rows-[0fr] [margin-top:calc(var(--collapse-gap,16px)*-1)] invisible',
		`[transition:${t('grid-template-rows', 420, open ? 0 : 140)},${t('margin-top', 420, open ? 0 : 140)},visibility_0s_linear_${open ? 0 : 560}ms]`,
		instant,
	].join(' ');
};

/** The clip: hides the content while the room is narrower; its padding and negative margin keep shadows uncut. */
export const collapseClip = (axis: CollapseAxis, from: CollapseFrom) =>
	axis === 'x'
		? `flex min-w-0 overflow-hidden p-[3px] m-[-3px] ${from === 'right' ? 'justify-end' : ''}`
		: 'min-h-0 overflow-hidden m-[-12px_-6px_-6px] p-[12px_6px_6px]';

/** The content: fades, slides, shrinks and blurs; on an open it waits for the room (140 / 160 ms). */
export const collapseContent = (axis: CollapseAxis, from: CollapseFrom, open: boolean) => {
	if (axis === 'x') {
		const x = from === 'right' ? 10 : -10;
		const origin = from === 'right' ? 'right' : 'left';
		const delay = open ? 140 : 0;
		return [
			'flex',
			open
				? 'opacity-100 [transform:none] [filter:none]'
				: `opacity-0 [transform:translateX(${x}px)_scale(0.94)] [transform-origin:${origin}_center] [filter:blur(4px)]`,
			`[transition:opacity_220ms_ease_${delay}ms,transform_300ms_var(--collapse-ease)_${delay}ms,filter_220ms_ease_${delay}ms]`,
			still,
			instant,
		].join(' ');
	}
	const delay = open ? 160 : 0;
	return [
		open
			? 'opacity-100 [transform:none] [filter:none]'
			: 'opacity-0 [transform:translateY(-10px)_scale(0.97)] [transform-origin:top_center] [filter:blur(6px)]',
		`[transition:opacity_260ms_ease_${delay}ms,transform_380ms_var(--collapse-ease)_${delay}ms,filter_260ms_ease_${delay}ms]`,
		still,
		instant,
	].join(' ');
};
