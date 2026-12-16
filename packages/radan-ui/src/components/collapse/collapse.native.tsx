import { useEffect, useRef, useState } from 'react';
import { LayoutAnimation, View } from 'react-native';

import { cn } from '../../lib/cn';
import { useReducedMotion } from '../../lib/reduced-motion.native';
import type { CollapseProps } from './collapse.contract';
import { collapseNativeRoom } from './collapse.variants';

// The web's 420 ms (y) / 340 ms (x) room, on the platform's ease-in-out (LayoutAnimation has no custom curve).
const durations = { x: 340, y: 420 } as const;
// One frame after the animation: the close has landed.
const frame = 17;

/**
 * THE appear / disappear animation, native: the room's height (`y`) or width (`x`) animates with LayoutAnimation, so
 * what is below (or beside) follows in the same frame. Closed, it stays mounted, clipped to no size, hidden from the
 * screen reader and not touchable. Under the OS "reduce motion" setting (or a test run without animations) it opens and
 * closes at once.
 */
export const Collapse = ({ open, axis = 'x', from = 'left', className, onClosed, children }: CollapseProps) => {
	const still = useReducedMotion();
	const duration = durations[axis];
	// The room on screen lags `open` by one commit: the animation is configured in an effect, then the room moves, so a
	// render React throws away (StrictMode, a concurrent render) never configures one.
	const [shown, setShown] = useState(open);
	useEffect(() => {
		if (shown === open) {
			return;
		}
		if (!still) {
			LayoutAnimation.configureNext(LayoutAnimation.create(duration, 'easeInEaseOut', 'opacity'));
		}
		// oxlint-disable-next-line react/set-state-in-effect -- the room moves one commit after LayoutAnimation is configured
		setShown(open);
	}, [open, shown, still, duration]);
	// `onClosed` runs on our own clock (LayoutAnimation's end callback is not called on every platform): once per close
	// that ends closed; a reopen or an unmount before the end cancels it.
	const latest = useRef({ onClosed, still, duration });
	useEffect(() => {
		latest.current = { onClosed, still, duration };
	});
	const wasOpen = useRef(open);
	useEffect(() => {
		const closing = wasOpen.current && !open;
		wasOpen.current = open;
		if (!closing) {
			return;
		}
		if (latest.current.still) {
			latest.current.onClosed?.();
			return;
		}
		const timer = setTimeout(() => latest.current.onClosed?.(), latest.current.duration + frame);
		return () => clearTimeout(timer);
	}, [open]);
	return (
		<View
			accessibilityElementsHidden={!open}
			importantForAccessibility={open ? 'auto' : 'no-hide-descendants'}
			pointerEvents={open ? 'auto' : 'none'}
			className={cn(collapseNativeRoom(axis, from, shown), className)}
		>
			{children}
		</View>
	);
};

export type { CollapseAxis, CollapseFrom, CollapseProps } from './collapse.contract';
