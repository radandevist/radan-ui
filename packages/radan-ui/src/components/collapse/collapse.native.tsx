import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { AccessibilityInfo, LayoutAnimation, View } from 'react-native';

import { cn } from '../../lib/cn';
import type { CollapseProps } from './collapse.contract';
import { collapseNativeRoom } from './collapse.variants';

// The OS "reduce motion" setting, read once and followed for the app's life: one listener for every Collapse on screen
// (the same store as the native Bone's pulse).
// ponytail: the subscription is never removed (an app-lifetime setting, a single listener).
let reduced = false;
let started = false;
// A change event is newer than the first query: once one arrived, the query's late answer is dropped.
let heard = false;
const listeners = new Set<() => void>();
const set = (value: boolean) => {
	reduced = value;
	for (const listener of listeners) {
		listener();
	}
};
const subscribe = (listener: () => void) => {
	listeners.add(listener);
	if (!started) {
		started = true;
		void AccessibilityInfo.isReduceMotionEnabled().then((value) => {
			if (!heard) {
				set(value);
			}
		});
		AccessibilityInfo.addEventListener('reduceMotionChanged', (value) => {
			heard = true;
			set(value);
		});
	}
	return () => {
		listeners.delete(listener);
	};
};
const useReducedMotion = () => useSyncExternalStore(subscribe, () => reduced);

// The web's 420 ms (y) / 340 ms (x) room, on the platform's ease-in-out (LayoutAnimation has no custom curve).
const motion = (duration: number) => LayoutAnimation.create(duration, 'easeInEaseOut', 'opacity');

/**
 * THE appear / disappear animation, native: the room's height (`y`) or width (`x`) animates with LayoutAnimation, so
 * what is below (or beside) follows in the same frame. Closed, it stays mounted, clipped to no size, hidden from the
 * screen reader and not touchable. Under the OS "reduce motion" setting it opens and closes at once.
 */
export const Collapse = ({ open, axis = 'x', from = 'left', className, onClosed, children }: CollapseProps) => {
	const still = useReducedMotion();
	const [shown, setShown] = useState(open);
	// What is on screen now, read by the animation's end (after the commit) and by the reduced-motion close.
	const openRef = useRef(open);
	// LayoutAnimation animates the next layout pass: it is set while rendering the change, before React commits it.
	if (shown !== open) {
		setShown(open);
		if (!still) {
			// oxlint-disable-next-line react/refs -- the ref is read when the animation ends, after the commit, not while rendering
			LayoutAnimation.configureNext(motion(axis === 'y' ? 420 : 340), () => {
				// A close that ends closed (not one cancelled by a reopen).
				if (!open && !openRef.current) {
					onClosed?.();
				}
			});
		}
	}
	useEffect(() => {
		// Reduced motion: no animation to wait for, a close has ended as soon as it is on screen.
		if (still && openRef.current && !open) {
			onClosed?.();
		}
		openRef.current = open;
	}, [open, still, onClosed]);
	return (
		<View
			accessibilityElementsHidden={!open}
			importantForAccessibility={open ? 'auto' : 'no-hide-descendants'}
			pointerEvents={open ? 'auto' : 'none'}
			className={cn(collapseNativeRoom(axis, from, open), className)}
		>
			{children}
		</View>
	);
};

export type { CollapseAxis, CollapseFrom, CollapseProps } from './collapse.contract';
