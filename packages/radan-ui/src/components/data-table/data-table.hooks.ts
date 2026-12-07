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

/** The body's scroll carries the pinned boxes (header, totals) sideways. */
export const followScroll = (boxes: ReadonlySet<HTMLElement>, left: number) => {
	for (const box of boxes) {
		box.scrollLeft = left;
	}
};
