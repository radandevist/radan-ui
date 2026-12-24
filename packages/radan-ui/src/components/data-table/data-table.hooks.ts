import { useEffect } from 'react';

// ponytail: constant-speed scroll while the mouse sits within 96px of an edge.
// No easing/gradient — the scrollbar, shift+wheel and swipe cover the rest.
export const useEdgeScroll = (el: HTMLElement | null) => {
	useEffect(() => {
		if (!el || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches !== false) {
			return;
		}
		let timer = 0;
		const move = (e: PointerEvent) => {
			const r = el.getBoundingClientRect();
			const step = (r.right - e.clientX < 96 ? 12 : 0) - (e.clientX - r.left < 96 ? 12 : 0);
			clearInterval(timer);
			if (step) {
				timer = window.setInterval(() => (el.scrollLeft += step), 16);
			}
		};
		const stop = () => clearInterval(timer);
		el.addEventListener('pointermove', move);
		el.addEventListener('pointerleave', stop);
		return () => {
			clearInterval(timer);
			el.removeEventListener('pointermove', move);
			el.removeEventListener('pointerleave', stop);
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

/**
 * When the rows scroll inside the table (a parent with a fixed height), their vertical scrollbar takes width from the rows
 * only. The frame carries that width in `--table-scrollbar`, unset while there is no scrollbar: see `besideScrollbar`.
 */
export const useScrollbarWidth = (frame: HTMLElement | null, scroller: HTMLElement | null) => {
	useEffect(() => {
		// jsdom has no ResizeObserver.
		if (!frame || !scroller || !window.ResizeObserver) {
			return;
		}
		const measure = () => {
			const width = scroller.offsetWidth - scroller.clientWidth;
			if (width > 0) {
				frame.style.setProperty('--table-scrollbar', `${width}px`);
			} else {
				frame.style.removeProperty('--table-scrollbar');
			}
		};
		// A scrollbar that comes or goes changes the content box, so the observer sees it.
		const observer = new ResizeObserver(measure);
		observer.observe(scroller);
		return () => {
			observer.disconnect();
			frame.style.removeProperty('--table-scrollbar');
		};
	}, [frame, scroller]);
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
