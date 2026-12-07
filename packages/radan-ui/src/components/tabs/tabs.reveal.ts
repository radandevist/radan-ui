import { useEffect, useRef, useState } from 'react';

/** The active tab of a bar: Base UI's `data-active` or a link's `aria-current="page"`. */
const ACTIVE = '[data-active],[aria-current="page"]';

/** Scrolls the bar's own `scrollLeft` so the active tab is fully visible (the page never scrolls vertically). */
const revealActive = (list: HTMLElement, behavior: ScrollBehavior) => {
	const tab = list.querySelector<HTMLElement>(ACTIVE);
	if (!tab) {
		return;
	}
	const a = tab.getBoundingClientRect();
	const l = list.getBoundingClientRect();
	let left = 0;
	if (a.left < l.left) {
		left = a.left - l.left;
	} else if (a.right > l.right) {
		left = a.right - l.right;
	}
	if (left && 'scrollBy' in list) {
		list.scrollBy({ left, behavior });
	}
};

/**
 * Callback ref for the bar: reveals the active tab on mount and whenever it changes, not on every render (so it never fights
 * the user's swipe). A bar with no width yet (closed drawer) is revealed once it gets one (ResizeObserver).
 */
export const useRevealActive = <T extends HTMLElement>() => {
	const [list, setList] = useState<T | null>(null);
	const last = useRef<Element | null>(null);
	useEffect(() => {
		if (!list || list.getAttribute('aria-orientation') === 'vertical' || list.dataset.orientation === 'vertical') {
			return;
		}
		/** Whether there is nothing left to wait for. */
		const run = () => {
			const tab = list.querySelector(ACTIVE);
			if (tab === last.current) {
				return true;
			}
			if (list.clientWidth === 0) {
				return false;
			}
			last.current = tab;
			// No matchMedia (jsdom): jump.
			const reduced = !window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
			revealActive(list, reduced ? 'auto' : 'smooth');
			return true;
		};
		if (run() || !('ResizeObserver' in window)) {
			return;
		}
		const observer = new ResizeObserver(() => {
			if (run()) {
				observer.disconnect();
			}
		});
		observer.observe(list);
		return () => observer.disconnect();
	});
	return setList;
};
