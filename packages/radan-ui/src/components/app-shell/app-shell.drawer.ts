import { useEffect, useRef } from 'react';

import { claimsAlong, clearSurface, EXIT_MS, paintSurface, reduced, SNAP_MS } from '../sheet/sheet.drag';

declare global {
	interface Window {
		/** Not in the DOM types yet: absent in a browser without it. */
		CloseWatcher?: new () => { onclose: (() => void) | null; destroy: () => void };
	}
}

/** The width, from the left edge of the window, where a touch may start the opening drag. */
export const EDGE_ZONE = 24;
const OPEN_SHARE = 0.35;
const FLING = 0.5;
const TAP_SLOP = 4;
/** Not phone: the frame shows the same links. The negation of `md`, so no fractional width falls between. */
const WIDE = '(min-width: 48rem)';

/** Whether releasing an opening drag of `distance` px, on a drawer `size` px wide, at `velocity` px/ms to the right, opens it. */
export const shouldOpen = (distance: number, size: number, velocity: number) =>
	distance > TAP_SLOP && velocity >= -FLING && (velocity > FLING || distance >= size * OPEN_SHARE);

const INTERACTIVE =
	'button, a, input, textarea, select, summary, [role="button"], [role="link"], [role="slider"], [contenteditable]';
/** A dialog, a confirmation, a menu or a list of choices that is open: the swipe leaves the screen to it. */
const OTHER_SURFACE = '[role="dialog"], [role="alertdialog"], dialog[open], [role="menu"], [role="listbox"]';

const scrollsSideways = (target: Element | null) => {
	for (let el = target; el; el = el.parentElement) {
		if (el.scrollWidth > el.clientWidth && /auto|scroll/.test(getComputedStyle(el).overflowX)) {
			return true;
		}
	}
	return false;
};

/** Whatever handles its own sideways drag (a slider, a carousel) says so with `touch-action` `none` or `pan-y` (alone or with `pinch-zoom`); the library's slider also in its own padding. */
const handlesOwnDrag = (target: Element | null) => {
	if (target?.closest('[data-slot="slider"]')) {
		return true;
	}
	for (let el = target; el; el = el.parentElement) {
		const { touchAction } = getComputedStyle(el);
		// react-doctor-disable-next-line react-doctor/js-set-map-lookups -- `touchAction` is a string, not a list: `includes` is a substring test
		if (touchAction === 'none' || (touchAction.includes('pan-y') && !touchAction.includes('pan-x'))) {
			return true;
		}
	}
	return false;
};

/** What a touch may start the edge swipe on: not a control, anything that drags by itself, a sideways scroller, a selection, or while another surface is open. */
export const edgeMayStart = (target: Element | null) =>
	target?.closest(INTERACTIVE) === null &&
	!handlesOwnDrag(target) &&
	!scrollsSideways(target) &&
	(window.getSelection()?.toString() ?? '') === '' &&
	document.querySelector(OTHER_SURFACE) === null;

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
 * It never fights the system: the pointer listeners are passive, and the only `preventDefault` is on the touch moves of
 * a swipe that started in the edge band and is already claimed (the page must not pan under it), never at the start. A
 * `pointercancel` (the browser took the gesture: iOS Safari's Back, Android's gesture navigation) never opens, it puts
 * back what the claim opened. It starts only within `EDGE_ZONE` px of the edge, with one finger, on nothing that
 * handles a touch itself (controls, sliders, sideways scrollers, a text selection), and while no other surface is
 * open. Nothing is listened to from `md` or when `enabled` is false.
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
		const wide = window.matchMedia(WIDE);
		let stop: (() => void) | undefined;
		const sync = () => {
			stop?.();
			stop = wide.matches ? undefined : listen(latest);
		};
		sync();
		wide.addEventListener('change', sync);
		return () => {
			wide.removeEventListener('change', sync);
			stop?.();
		};
	}, [enabled]);
};

const listen = (latest: { current: { open: boolean; onOpenChange: (open: boolean) => void } }) => {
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
		timer = window.setTimeout(run, reduced() ? 0 : ms);
	};

	// Once the swipe is ours the page must not pan under it: the browser would cancel the pointer stream. Only while a
	// touch that started in the band is down; a system gesture still wins (it sends a cancel).
	const onTouchMove = (e: TouchEvent) => {
		if (drag?.claimed && e.cancelable) {
			e.preventDefault();
		}
	};
	const end = () => {
		drag = null;
		window.removeEventListener('touchmove', onTouchMove);
	};

	const goBack = () => {
		const still = reduced();
		paint(width(), still ? 'none' : `translate ${EXIT_MS}ms var(--surface-ease-exit, cubic-bezier(0.4,0,1,1))`);
		settle(EXIT_MS, () => latest.current.onOpenChange(false));
	};

	const onDown = (e: PointerEvent) => {
		swallowClick = false;
		// A second finger: a pinch or a scroll, not the swipe. What the first one opened goes back.
		if (!e.isPrimary) {
			if (drag?.claimed) {
				goBack();
			}
			end();
			return;
		}
		if (e.button !== 0 || e.pointerType === 'mouse' || e.clientX > EDGE_ZONE || latest.current.open) {
			return;
		}
		end();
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
		window.addEventListener('touchmove', onTouchMove, { passive: false });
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
				end();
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

	const onUp = (e: PointerEvent) => {
		const d = drag;
		if (d?.id !== e.pointerId) {
			return;
		}
		end();
		if (!d.claimed) {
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
		if (d?.id !== e.pointerId) {
			return;
		}
		end();
		if (d.claimed) {
			goBack();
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
};

/** Closes the drawer when the window grows to md: from there the frame shows the same links. */
export const useCloseAtMd = (open: boolean, onOpenChange: (open: boolean) => void) => {
	useEffect(() => {
		if (!open) {
			return;
		}
		const wide = window.matchMedia(WIDE);
		const check = () => wide.matches && onOpenChange(false);
		check();
		wide.addEventListener('change', check);
		return () => wide.removeEventListener('change', check);
	}, [open, onOpenChange]);
};

/**
 * The platform's way to close what is on top where there is one: the Android Back gesture, and Escape. No history
 * entry is written, so a router is never involved. A browser without `CloseWatcher` (iOS Safari) goes back a page.
 */
export const useCloseWatcher = (open: boolean, onOpenChange: (open: boolean) => void) => {
	const latest = useRef(onOpenChange);
	useEffect(() => {
		latest.current = onOpenChange;
	});
	useEffect(() => {
		if (!open || !window.CloseWatcher) {
			return;
		}
		const watcher = new window.CloseWatcher();
		watcher.onclose = () => latest.current(false);
		return () => watcher.destroy();
	}, [open]);
};
