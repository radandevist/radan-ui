import { useEffect } from 'react';

// ponytail: constant-speed scroll while the mouse rests within 96px of an edge, never over the pinned first column
// (its checkboxes and links live there). No easing/gradient: the scrollbar, shift+wheel and swipe cover the rest.
// It never fights the person: a sideways wheel, a press (a click on a control, a drag, the scrollbar) stops it, and it
// stays stopped until the pointer has left the zone.
export const useEdgeScroll = (el: HTMLElement | null) => {
	useEffect(() => {
		if (!el || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches !== false) {
			return;
		}
		let timer = 0;
		let held = false;
		const stop = () => clearInterval(timer);
		const hold = () => {
			held = true;
			stop();
		};
		const leave = () => {
			stop();
			held = false;
		};
		const move = (e: PointerEvent) => {
			if (e.pointerType !== 'mouse') {
				return;
			}
			const r = el.getBoundingClientRect();
			// The pinned first cell of a row (not the empty state's one-cell row).
			const pinned =
				el.querySelector('tr:not([data-grid-skip]) > td:first-child')?.getBoundingClientRect().right ?? r.left;
			const step = (r.right - e.clientX < 96 ? 12 : 0) - (e.clientX - r.left < 96 && e.clientX > pinned ? 12 : 0);
			stop();
			if (!step) {
				held = false;
			} else if (!held) {
				timer = window.setInterval(() => (el.scrollLeft += step), 16);
			}
		};
		const wheel = (e: WheelEvent) => e.deltaX !== 0 && hold();
		el.addEventListener('pointermove', move);
		el.addEventListener('pointerleave', leave);
		el.addEventListener('pointerdown', hold);
		el.addEventListener('wheel', wheel, { passive: true });
		return () => {
			stop();
			el.removeEventListener('pointermove', move);
			el.removeEventListener('pointerleave', leave);
			el.removeEventListener('pointerdown', hold);
			el.removeEventListener('wheel', wheel);
		};
	}, [el]);
};

// While the page scrolls, rows passing under a still pointer would each repaint their hover (every cell and its
// buttons): measured as most of the paint of a scroll on a 2560 px window. The table ignores the pointer until 150 ms
// after the last scroll event, as the browser does natively for its own hover once a scroll ends. The page is the
// nearest `main`.
export const useNoHoverWhileScrolling = (el: HTMLDivElement | null) => {
	useEffect(() => {
		const page = el?.closest('main');
		if (!el || !page) {
			return;
		}
		let timer = 0;
		const onScroll = () => {
			// Set once per scroll: each write restyles the whole table.
			if (el.dataset.scrolling === undefined) {
				el.dataset.scrolling = '';
			}
			clearTimeout(timer);
			timer = window.setTimeout(() => delete el.dataset.scrolling, 150);
		};
		page.addEventListener('scroll', onScroll, { passive: true });
		return () => {
			clearTimeout(timer);
			page.removeEventListener('scroll', onScroll);
		};
	}, [el]);
};

/** What the body last wrote into each pinned box, to tell a scroll it caused from one the browser did on its own. */
const pushed = new WeakMap<HTMLElement, number>();

/** Puts a pinned box at `left` and remembers it, so the box's own (late) scroll event is not taken for the browser's. */
export const pushScroll = (box: HTMLElement, left: number) => {
	box.scrollLeft = left;
	pushed.set(box, box.scrollLeft);
};

/** The box scrolled away from what the body gave it: the browser did it (focus, click on a clipped header). */
export const scrolledByBrowser = (box: HTMLElement) => box.scrollLeft !== pushed.get(box);

/** The body's scroll carries the pinned boxes (header, totals) sideways. */
export const followScroll = (boxes: ReadonlySet<HTMLElement>, left: number) => {
	for (const box of boxes) {
		pushScroll(box, left);
	}
};
