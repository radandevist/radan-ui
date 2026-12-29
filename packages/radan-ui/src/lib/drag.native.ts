import { useEffect, useRef } from 'react';

/** A drag since the touch went down: the distance in points and the speed in points per ms (the web's units). */
export type Drag = { dx: number; dy: number; vx: number; vy: number };

type Touch = { nativeEvent: { pageX: number; pageY: number; timestamp: number; locationX?: number } };
type Track = { x: number; y: number; lastX: number; lastY: number; lastT: number; vx: number; vy: number };

type Options = {
	/** A finger went down here: `true` takes the touch at once (a still press is ours too). Default: only a drag is. */
	press?: (event: Touch) => boolean;
	/** Whether this move makes the drag ours (past a tap slop, in the right direction): a tap keeps its press. */
	claim: (drag: Drag) => boolean;
	move: (drag: Drag) => void;
	release: (drag: Drag) => void;
	/** The OS took the touch away (a scroll, a system gesture). */
	cancel: () => void;
	/** Whether the drag lets another responder (a scroll view) take the touch now. Default: never. */
	yieldTouch?: () => boolean;
};

/**
 * React Native's responder props for a drag: spread them on the View that drags. PanResponder's job (distance and a
 * smoothed speed, as the web's sheet drag), written as plain handlers because PanResponder's config is built during
 * render. Claimed, the drag is never given up to a scroll view.
 */
export const useDrag = (options: Options) => {
	const latest = useRef(options);
	useEffect(() => {
		latest.current = options;
	});
	const track = useRef<Track | null>(null);

	const start = ({ nativeEvent: t }: Touch) => {
		track.current = { x: t.pageX, y: t.pageY, lastX: t.pageX, lastY: t.pageY, lastT: t.timestamp, vx: 0, vy: 0 };
	};
	const follow = ({ nativeEvent: t }: Touch): Drag => {
		const d = track.current ?? {
			x: t.pageX,
			y: t.pageY,
			lastX: t.pageX,
			lastY: t.pageY,
			lastT: t.timestamp,
			vx: 0,
			vy: 0,
		};
		track.current = d;
		const dt = t.timestamp - d.lastT;
		// Smoothed like the web's drag; after a pause (no move for 100 ms) the old speed is stale, so it is dropped: a
		// finger held still then lifted is not a fling. A move under 8 ms after the last sample (the first one can
		// land right after the touch) is no sample: a speed over a millisecond is noise.
		if (dt >= 8) {
			const keep = dt > 100 ? 0 : 0.2;
			d.vx = (1 - keep) * ((t.pageX - d.lastX) / dt) + keep * d.vx;
			d.vy = (1 - keep) * ((t.pageY - d.lastY) / dt) + keep * d.vy;
			d.lastX = t.pageX;
			d.lastY = t.pageY;
			d.lastT = t.timestamp;
		}
		return { dx: t.pageX - d.x, dy: t.pageY - d.y, vx: d.vx, vy: d.vy };
	};

	return {
		// Asked on every touch down: it notes where the touch started; the press stays the controls' unless `press` takes it.
		onStartShouldSetResponder: (event: Touch) => {
			start(event);
			return latest.current.press?.(event) ?? false;
		},
		onMoveShouldSetResponder: (event: Touch) => latest.current.claim(follow(event)),
		onResponderTerminationRequest: () => latest.current.yieldTouch?.() ?? false,
		onResponderMove: (event: Touch) => latest.current.move(follow(event)),
		// The lift repeats the last move's position: it updates the distance only and keeps the speed of the last moves
		// (the web's sheet drag does the same), else every flick would end at speed 0.
		onResponderRelease: ({ nativeEvent: t }: Touch) => {
			const d = track.current;
			track.current = null;
			if (!d) {
				latest.current.release({ dx: 0, dy: 0, vx: 0, vy: 0 });
				return;
			}
			// Held still for 100 ms before the lift: no fling.
			const stale = t.timestamp - d.lastT > 100;
			latest.current.release({
				dx: t.pageX - d.x,
				dy: t.pageY - d.y,
				vx: stale ? 0 : d.vx,
				vy: stale ? 0 : d.vy,
			});
		},
		onResponderTerminate: () => {
			track.current = null;
			latest.current.cancel();
		},
	};
};
