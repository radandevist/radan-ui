import { useRef, type MouseEvent, type PointerEvent } from 'react';

// ShopKartOS's `useSheetDrag`, the `y` axis only. A drag past 80 px, a quarter of the sheet or a fling closes it.
const DISMISS_DISTANCE = 80;
const DISMISS_SHARE = 0.25;
const FLING = 0.5;
const TAP_SLOP = 4;
// ponytail: fixed exit / snap durations; the CSS variables of the transition setting are not read here.
const EXIT_MS = 200;
const SNAP_MS = 250;

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const after = (ms: number, run: () => void) => window.setTimeout(run, reduced() ? 0 : ms);

export const shouldDismiss = (distance: number, size: number, velocity: number) =>
	distance > TAP_SLOP &&
	velocity >= -FLING &&
	(velocity > FLING || distance > DISMISS_DISTANCE || distance > size * DISMISS_SHARE);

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
 * Drag the sheet down to close it. Spread `handlers` on the drag zones, `popupRef` on the popup, `backdropRef` on the
 * backdrop. The drag starts once the gesture leaves the tap slop mostly vertically, so a tap keeps its click; the
 * click that ends a mouse drag is swallowed. Released, the sheet slides out then calls `onDismiss`, or snaps back.
 */
export const useSheetDrag = (onDismiss: () => void) => {
	const popupRef = useRef<HTMLDivElement>(null);
	const backdropRef = useRef<HTMLDivElement>(null);
	const drag = useRef<Drag | null>(null);
	const dragged = useRef(false);

	const paint = (distance: number, transition: string) => {
		const popup = popupRef.current;
		if (!popup) {
			return;
		}
		popup.style.transition = transition;
		popup.style.translate = `0 ${distance}px`;
		const backdrop = backdropRef.current;
		if (backdrop) {
			backdrop.style.transition = transition.replace('translate', 'opacity');
			backdrop.style.opacity = String(Math.max(0, 1 - distance / popup.offsetHeight));
		}
	};
	// Drops the inline styles once settled, so Escape and the backdrop keep the CSS exit.
	const clear = () => {
		for (const el of [popupRef.current, backdropRef.current]) {
			el?.style.removeProperty('transition');
			el?.style.removeProperty('translate');
			el?.style.removeProperty('opacity');
		}
	};

	const release = (cancelled: boolean) => {
		const d = drag.current;
		drag.current = null;
		if (!d?.claimed) {
			return;
		}
		// Reduced motion: no inline slide or snap, the surface just goes (or stays).
		const still = reduced();
		if (!cancelled && shouldDismiss(d.distance, d.size, d.velocity)) {
			paint(d.size, still ? 'none' : `translate ${EXIT_MS}ms cubic-bezier(0.4,0,1,1)`);
			after(EXIT_MS, onDismiss);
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
				size: popupRef.current?.offsetHeight ?? 0,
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
			if (d.claimed === undefined) {
				if (Math.max(Math.abs(dx), Math.abs(dy)) <= TAP_SLOP) {
					return;
				}
				d.claimed = Math.abs(dy) > Math.abs(dx);
				if (!d.claimed) {
					drag.current = null;
					return;
				}
				// Captured only now: a tap on a control inside the zone keeps its click.
				e.currentTarget.setPointerCapture(e.pointerId);
				dragged.current = true;
			}
			const dt = e.timeStamp - d.lastT;
			if (dt > 0) {
				d.velocity = 0.8 * ((dy - d.last) / dt) + 0.2 * d.velocity;
			}
			d.last = dy;
			d.lastT = e.timeStamp;
			d.distance = Math.max(0, dy);
			paint(d.distance, 'none');
		},
		onPointerUp: (e: PointerEvent<HTMLElement>) => {
			if (drag.current?.id === e.pointerId) {
				release(false);
			}
		},
		onPointerCancel: (e: PointerEvent<HTMLElement>) => {
			if (drag.current?.id === e.pointerId) {
				release(true);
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
