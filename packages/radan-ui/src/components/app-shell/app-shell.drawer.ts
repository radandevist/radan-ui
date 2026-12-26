import { useEffect, useRef } from 'react';

import { claimsAlong, clearSurface, EXIT_MS, paintSurface, reduced, SNAP_MS } from '../sheet/sheet.drag';

/** The width, from the left edge of the window, where a touch may start the opening drag. */
export const EDGE_ZONE = 24;
const OPEN_SHARE = 0.35;
const FLING = 0.5;
const TAP_SLOP = 4;
const PHONE = '(max-width: 47.99rem)';

/** Whether releasing an opening drag of `distance` px, on a drawer `size` px wide, at `velocity` px/ms to the right, opens it. */
export const shouldOpen = (distance: number, size: number, velocity: number) =>
	distance > TAP_SLOP && velocity >= -FLING && (velocity > FLING || distance >= size * OPEN_SHARE);

const INTERACTIVE =
	'button, a, input, textarea, select, summary, [role="button"], [role="link"], [role="slider"], [contenteditable]';

const scrollsSideways = (target: Element | null) => {
	for (let el = target; el; el = el.parentElement) {
		if (el.scrollWidth > el.clientWidth && /auto|scroll/.test(getComputedStyle(el).overflowX)) {
			return true;
		}
	}
	return false;
};

/** What a touch may start the edge swipe on: not a control, a slider, a sideways scroller, a selection, or while a dialog is open. */
export const edgeMayStart = (target: Element | null) =>
	target?.closest(INTERACTIVE) === null &&
	!scrollsSideways(target) &&
	(window.getSelection()?.toString() ?? '') === '' &&
	document.querySelector('[role="dialog"], dialog[open]') === null;

const surface = () => {
	const popup = document.querySelector<HTMLElement>('[data-slot="app-shell-drawer"]');
	// Same portal, with a focus guard between them.
	return { popup, backdrop: popup?.parentElement?.querySelector<HTMLElement>('[data-slot="sheet-backdrop"]') ?? null };
};

type EdgeDrag = {
	id: number;
	startX: number;
	startY: number;
	claimed: boolean | undefined;
	reduced: boolean;
	distance: number;
	last: number;
	lastT: number;
	velocity: number;
};

/**
 * Opens the drawer with a swipe from the left edge, below md. The drawer is opened at the claim and follows the finger
 * (the same paint as the closing drag); past 35 % of its width, or flicked, it stays open, else it goes back.
 * It never fights the system: the pointer listeners are passive, the only `preventDefault` is on the touch moves of a
 * swipe already claimed (the page must not pan under it), never at the start; a `pointercancel` (the browser took the
 * gesture: iOS Safari's Back, Android's gesture navigation) never opens, it closes what the claim opened. It starts only within `EDGE_ZONE` px of the edge, with a finger, outside controls, sliders, sideways
 * scrollers and text selections, and while no other dialog is open.
 */
export const useEdgeSwipe = (open: boolean, onOpenChange: (open: boolean) => void, enabled: boolean) => {
	const latest = useRef({ open, onOpenChange });
	useEffect(() => {
		latest.current = { open, onOpenChange };
	});
	useEffect(() => {
		if (!enabled) {
			return;
		}
		let drag: EdgeDrag | null = null;
		let swallowClick = false;
		let frame: number | undefined;
		let timer: number | undefined;
		const width = () => surface().popup?.offsetWidth ?? window.innerWidth - 48;
		const paint = (distance: number, transition: string) => {
			const { popup, backdrop } = surface();
			paintSurface(popup ?? null, backdrop, 'x', distance, transition);
		};
		const settle = (ms: number, run: () => void) => {
			window.clearTimeout(timer);
			timer = window.setTimeout(run, ms);
		};

		const onDown = (e: PointerEvent) => {
			swallowClick = false;
			if (
				!e.isPrimary ||
				e.button !== 0 ||
				e.pointerType === 'mouse' ||
				e.clientX > EDGE_ZONE ||
				latest.current.open ||
				!window.matchMedia(PHONE).matches
			) {
				return;
			}
			drag = null;
			if (!edgeMayStart(e.target instanceof Element ? e.target : null)) {
				return;
			}
			drag = {
				id: e.pointerId,
				startX: e.clientX,
				startY: e.clientY,
				claimed: undefined,
				reduced: false,
				distance: 0,
				last: 0,
				lastT: e.timeStamp,
				velocity: 0,
			};
		};

		const onMove = (e: PointerEvent) => {
			const d = drag;
			if (!d || d.id !== e.pointerId) {
				return;
			}
			const dx = e.clientX - d.startX;
			if (d.claimed === undefined) {
				const claims = claimsAlong('x', dx, e.clientY - d.startY);
				if (claims === undefined) {
					return;
				}
				d.claimed = claims && dx > 0;
				if (!d.claimed) {
					drag = null;
					return;
				}
				window.clearTimeout(timer);
				// Mounted only now, past the tap slop: a tap keeps its click.
				latest.current.onOpenChange(true);
				if (reduced()) {
					d.reduced = true;
					return;
				}
				// The popup mounts on the next commit: paint it once it exists, so its entrance never runs under the finger.
				frame = window.requestAnimationFrame(() => drag === d && paint(width() - d.distance, 'none'));
			}
			if (d.reduced) {
				return;
			}
			const dt = e.timeStamp - d.lastT;
			if (dt > 0) {
				d.velocity = 0.8 * ((dx - d.last) / dt) + 0.2 * d.velocity;
			}
			d.last = dx;
			d.lastT = e.timeStamp;
			d.distance = Math.min(width(), Math.max(0, dx));
			paint(width() - d.distance, 'none');
		};

		const goBack = () => {
			paint(width(), `translate ${EXIT_MS}ms var(--surface-ease-exit, cubic-bezier(0.4,0,1,1))`);
			settle(EXIT_MS, () => latest.current.onOpenChange(false));
		};

		const onUp = (e: PointerEvent) => {
			const d = drag;
			drag = null;
			if (!d?.claimed || d.id !== e.pointerId) {
				return;
			}
			swallowClick = true;
			if (d.reduced) {
				return;
			}
			if (shouldOpen(d.distance, width(), d.velocity)) {
				paint(0, `translate ${SNAP_MS}ms var(--surface-ease-enter, cubic-bezier(0.22,1,0.36,1))`);
				settle(SNAP_MS, () => {
					const { popup, backdrop } = surface();
					clearSurface(popup ?? null, backdrop);
				});
				return;
			}
			goBack();
		};

		// The browser took the gesture: never complete an open.
		const onCancel = (e: PointerEvent) => {
			const d = drag;
			drag = null;
			if (d?.claimed && d.id === e.pointerId) {
				goBack();
			}
		};

		// Once the swipe is ours the page must not pan under it: the browser would cancel the pointer stream at the first
		// move. Only then, and never at touchstart; a system gesture still wins (it sends a cancel).
		const onTouchMove = (e: TouchEvent) => {
			if (drag?.claimed && e.cancelable) {
				e.preventDefault();
			}
		};

		// A drag that ends over a link or a button must not follow it (`detail` 0: a keyboard click is never swallowed).
		const onClick = (e: MouseEvent) => {
			if (swallowClick && e.detail > 0) {
				swallowClick = false;
				e.preventDefault();
				e.stopPropagation();
			}
		};

		window.addEventListener('pointerdown', onDown, { passive: true });
		window.addEventListener('pointermove', onMove, { passive: true });
		window.addEventListener('pointerup', onUp, { passive: true });
		window.addEventListener('pointercancel', onCancel, { passive: true });
		window.addEventListener('click', onClick, true);
		window.addEventListener('touchmove', onTouchMove, { passive: false });
		return () => {
			window.removeEventListener('pointerdown', onDown);
			window.removeEventListener('pointermove', onMove);
			window.removeEventListener('pointerup', onUp);
			window.removeEventListener('pointercancel', onCancel);
			window.removeEventListener('click', onClick, true);
			window.removeEventListener('touchmove', onTouchMove);
			window.cancelAnimationFrame(frame ?? 0);
			window.clearTimeout(timer);
		};
	}, [enabled]);
};

/** Closes the drawer when the window grows to md: from there the frame shows the same links. */
export const useCloseAtMd = (open: boolean, onOpenChange: (open: boolean) => void) => {
	useEffect(() => {
		if (!open) {
			return;
		}
		const query = window.matchMedia(PHONE);
		const check = () => !query.matches && onOpenChange(false);
		check();
		query.addEventListener('change', check);
		return () => query.removeEventListener('change', check);
	}, [open, onOpenChange]);
};

const MARK = 'radanDrawer';
const marked = () => history.state?.[MARK] === true;
let pendingBack: number | undefined;

/**
 * The system Back closes the drawer, and the page stays. Opening adds one history entry (same address); a close by any
 * other means removes it again, unless the app has already moved on (a link): then the entry stays under the new page,
 * and `useSkipLeftover` steps over it.
 */
export const useBackToClose = (open: boolean, onOpenChange: (open: boolean) => void) => {
	useEffect(() => {
		if (!open) {
			return;
		}
		window.clearTimeout(pendingBack);
		if (!marked()) {
			history.pushState({ ...history.state, [MARK]: true }, '');
		}
		const onPop = () => onOpenChange(false);
		window.addEventListener('popstate', onPop);
		return () => {
			window.removeEventListener('popstate', onPop);
			// Deferred: a remount (strict mode) keeps the same entry.
			pendingBack = window.setTimeout(() => marked() && history.back());
		};
	}, [open, onOpenChange]);
};

/** A closed drawer's entry reached by Back (after a link was followed) is not a page: go on back. */
export const useSkipLeftover = (open: boolean) => {
	useEffect(() => {
		if (open) {
			return;
		}
		const onPop = () => marked() && history.back();
		window.addEventListener('popstate', onPop);
		return () => window.removeEventListener('popstate', onPop);
	}, [open]);
};
