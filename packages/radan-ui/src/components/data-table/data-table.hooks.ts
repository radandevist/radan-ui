import { useEffect } from 'react';

// ponytail: constant-speed scroll while a mouse rests within 96px of an edge, never over the pinned first column (its
// checkboxes and links live there); the left zone starts at that column's right edge. No easing: the scrollbar,
// shift+wheel and swipe cover the rest.
// One state, `tookOver`: as soon as the person acts (a sideways wheel, shift+wheel, a press, a key that moves the
// focus) the scroll stops, and it stays stopped until the pointer has left the zone, whatever scrolls meanwhile.
export const useEdgeScroll = (el: HTMLElement | null) => {
	useEffect(() => {
		if (!el || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches !== false) {
			return;
		}
		let timer = 0;
		let tookOver = false;
		const stop = () => clearInterval(timer);
		const takeOver = () => {
			tookOver = true;
			stop();
		};
		const move = (e: PointerEvent) => {
			// A press in progress (a drag, a text selection from the middle) is the person's.
			if (e.pointerType !== 'mouse' || e.buttons !== 0) {
				return;
			}
			const r = el.getBoundingClientRect();
			// The right edge of the pinned first cell of a row (not the empty state's one-cell row).
			const pinned = Math.max(
				r.left,
				el.querySelector('tr:not([data-grid-skip]) > td:first-child')?.getBoundingClientRect().right ?? r.left,
			);
			const over = e.clientX < pinned;
			const step = over ? 0 : (r.right - e.clientX < 96 ? 12 : 0) - (e.clientX - pinned < 96 ? 12 : 0);
			stop();
			if (!step) {
				tookOver = false;
			} else if (!tookOver) {
				timer = window.setInterval(() => (el.scrollLeft += step), 16);
			}
		};
		// While the page scrolls the table ignores the pointer and the browser sends a leave for a pointer that did not
		// move: only a pointer really outside the box gives the scroll back.
		const leave = (e: PointerEvent) => {
			// A leave always stops (the pinned header, a dialog, the window's edge may be over the box).
			stop();
			const r = el.getBoundingClientRect();
			if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
				tookOver = false;
			}
		};
		const wheel = (e: WheelEvent) => (e.deltaX !== 0 || e.shiftKey) && takeOver();
		el.addEventListener('pointermove', move);
		el.addEventListener('pointerleave', leave);
		el.addEventListener('pointerdown', takeOver);
		el.addEventListener('focusin', takeOver);
		el.addEventListener('wheel', wheel, { passive: true });
		return () => {
			stop();
			el.removeEventListener('pointermove', move);
			el.removeEventListener('pointerleave', leave);
			el.removeEventListener('pointerdown', takeOver);
			el.removeEventListener('focusin', takeOver);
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
