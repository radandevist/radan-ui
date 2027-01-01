import { useRef, type MouseEvent, type PointerEvent } from 'react';

// A drag toward the closing edge past 80 px, a quarter of the surface or a fling closes it.
const DISMISS_DISTANCE = 80;
const DISMISS_SHARE = 0.25;
const FLING = 0.5;
const TAP_SLOP = 4;
// A finger wobbles more than a mouse: along `x` (a drawer full of links) a tap may slide as far as a native one.
const SIDE_TAP_SLOP = 10;
// ponytail: fixed exit / snap durations; the CSS variables of the transition setting are not read here.
export const EXIT_MS = 200;
export const SNAP_MS = 250;
/** `y`: a surface rising from the bottom, closed by a drag down. `x`: a drawer on the left, closed by a drag left. */
export type DragAxis = 'x' | 'y';

export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const after = (ms: number, run: () => void) => window.setTimeout(run, reduced() ? 0 : ms);

/** A last move older than this at release: the finger had stopped, so no speed. */
const STALE_MS = 100;
/** A move closer than this to the last sample is no sample: a speed over a millisecond is noise (the first move can land right after the touch). */
const MIN_MS = 8;
type Speed = { last: number; lastT: number; velocity: number };

/**
 * Folds a move (position `at` along the axis, event time `t`) into the smoothed speed, in px/ms.  The times are the events', never the clock's.
 */
export const trackSpeed = (d: Speed, at: number, t: number) => {
	const dt = t - d.lastT;
	if (dt < MIN_MS) {
		return;
	}
	// After a pause only the old speed is dropped: the move that ends it still carries its distance over the real time.
	d.velocity = 0.8 * ((at - d.last) / dt) + 0.2 * (dt > STALE_MS ? 0 : d.velocity);
	d.last = at;
	d.lastT = t;
};

/** The speed at release time `t`: none when the last move is stale (fast, then stopped, then let go is not a flick). */
export const speedAt = (d: Speed, t: number) => (t - d.lastT > STALE_MS ? 0 : d.velocity);

export const shouldDismiss = (distance: number, size: number, velocity: number) =>
	distance > TAP_SLOP &&
	velocity >= -FLING &&
	(velocity > FLING || distance > DISMISS_DISTANCE || distance > size * DISMISS_SHARE);

/** Whether a gesture (`dx`, `dy`) is a drag along `axis`: undefined within the tap slop, then true or false (a scroll the browser keeps). */
export const claimsAlong = (axis: DragAxis, dx: number, dy: number): boolean | undefined => {
	if (Math.max(Math.abs(dx), Math.abs(dy)) <= (axis === 'x' ? SIDE_TAP_SLOP : TAP_SLOP)) {
		return undefined;
	}
	return axis === 'x' ? Math.abs(dx) > Math.abs(dy) : Math.abs(dy) > Math.abs(dx);
};

/** Paints the surface `distance` px from its open place along `axis` (0 = open, its own size = off screen); the backdrop fades with it. */
export const paintSurface = (
	popup: HTMLElement | null,
	backdrop: HTMLElement | null,
	axis: DragAxis,
	distance: number,
	transition: string,
) => {
	if (!popup) {
		return;
	}
	popup.style.transition = transition;
	popup.style.translate = axis === 'x' ? `${-distance}px 0` : `0 ${distance}px`;
	if (backdrop) {
		backdrop.style.transition = transition.replace('translate', 'opacity');
		backdrop.style.opacity = String(
			Math.max(0, 1 - distance / (axis === 'x' ? popup.offsetWidth : popup.offsetHeight)),
		);
	}
};

/** Drops the inline styles once settled, so Escape and the backdrop keep the CSS exit. */
export const clearSurface = (popup: HTMLElement | null, backdrop: HTMLElement | null) => {
	for (const el of [popup, backdrop]) {
		el?.style.removeProperty('transition');
		el?.style.removeProperty('translate');
		el?.style.removeProperty('opacity');
		el?.style.removeProperty('pointer-events');
	}
};

type Drag = {
	id: number;
	startX: number;
	startY: number;
	claimed: boolean | undefined;
	distance: number;
	size: number;
	last: number;
	lastT: number;
	velocity: number;
};

/**
 * Drag the surface toward its edge to close it: down (`axis` `y`, the default) or left (`x`). Spread `handlers` on the drag zones, `popupRef` on the popup, `backdropRef` on the
 * backdrop. The drag starts once the gesture leaves the tap slop mostly along the axis, so a tap keeps its click; the
 * click that ends a mouse drag is swallowed. Released, the sheet slides out then calls `onDismiss`, or snaps back.
 */
export const useSheetDrag = (onDismiss: () => void | boolean, axis: DragAxis = 'y') => {
	const popupRef = useRef<HTMLDivElement>(null);
	const backdropRef = useRef<HTMLDivElement>(null);
	const drag = useRef<Drag | null>(null);
	const dragged = useRef(false);

	const paint = (distance: number, transition: string) =>
		paintSurface(popupRef.current, backdropRef.current, axis, distance, transition);
	const clear = () => clearSurface(popupRef.current, backdropRef.current);

	const release = (cancelled: boolean, t: number) => {
		const d = drag.current;
		drag.current = null;
		if (!d?.claimed) {
			return;
		}
		// Reduced motion: no inline slide or snap, the surface just goes (or stays).
		const still = reduced();
		if (!cancelled && shouldDismiss(d.distance, d.size, speedAt(d, t))) {
			// It is leaving, and its controls slide under the finger: they take no press until it is gone or comes back.
			if (popupRef.current) {
				popupRef.current.style.pointerEvents = 'none';
			}
			paint(d.size, still ? 'none' : `translate ${EXIT_MS}ms cubic-bezier(0.4,0,1,1)`);
			// `onDismiss` answering `false` means the surface stays open (a question to ask first): it comes back.
			after(EXIT_MS, () => {
				if (onDismiss() === false) {
					clear();
				}
			});
			return;
		}
		paint(0, still ? 'none' : `translate ${SNAP_MS}ms cubic-bezier(0.22,1,0.36,1)`);
		after(SNAP_MS, clear);
	};

	const handlers = {
		onPointerDownCapture: () => {
			dragged.current = false;
		},
		onPointerDown: (e: PointerEvent<HTMLElement>) => {
			if (!e.isPrimary || e.button !== 0) {
				return;
			}
			drag.current = {
				id: e.pointerId,
				startX: e.clientX,
				startY: e.clientY,
				claimed: undefined,
				distance: 0,
				size: (axis === 'x' ? popupRef.current?.offsetWidth : popupRef.current?.offsetHeight) ?? 0,
				last: 0,
				lastT: e.timeStamp,
				velocity: 0,
			};
		},
		onPointerMove: (e: PointerEvent<HTMLElement>) => {
			const d = drag.current;
			if (!d || d.id !== e.pointerId) {
				return;
			}
			const dx = e.clientX - d.startX;
			const dy = e.clientY - d.startY;
			// Along the closing direction: down for `y`, left for `x`.
			const along = axis === 'x' ? -dx : dy;
			if (d.claimed === undefined) {
				d.claimed = claimsAlong(axis, dx, dy);
				if (d.claimed === undefined) {
					return;
				}
				if (!d.claimed) {
					drag.current = null;
					return;
				}
				// Captured only now: a tap on a control inside the zone keeps its click.
				e.currentTarget.setPointerCapture(e.pointerId);
				dragged.current = true;
			}
			trackSpeed(d, along, e.timeStamp);
			d.distance = Math.max(0, along);
			paint(d.distance, 'none');
		},
		onPointerUp: (e: PointerEvent<HTMLElement>) => {
			if (drag.current?.id === e.pointerId) {
				release(false, e.timeStamp);
			}
		},
		onPointerCancel: (e: PointerEvent<HTMLElement>) => {
			if (drag.current?.id === e.pointerId) {
				release(true, e.timeStamp);
			}
		},
		onClickCapture: (e: MouseEvent<HTMLElement>) => {
			if (dragged.current && e.detail > 0) {
				dragged.current = false;
				e.preventDefault();
				e.stopPropagation();
			}
		},
	};

	return { popupRef, backdropRef, handlers };
};
