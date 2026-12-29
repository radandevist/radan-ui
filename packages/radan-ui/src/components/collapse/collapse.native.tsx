import { useEffect, useRef, useState } from 'react';
// react-doctor-disable-next-line react-doctor/rn-prefer-reanimated -- LayoutAnimation runs on the platform, not the JS thread; Reanimated would be a new peer dependency for every app
import { LayoutAnimation, View } from 'react-native';

import { cn } from '../../lib/cn';
import { useReducedMotion } from '../../lib/reduced-motion.native';
import type { CollapseProps } from './collapse.contract';
import { collapseNativeRoom } from './collapse.variants';

// The web's 240 ms room, on the platform's ease-in-out (LayoutAnimation has no custom curve).
const duration = 240;
// One frame after the animation: the close has landed.
const frame = 17;
const measureUnwrapped = { overflow: 'scroll' } as const;

/**
 * THE appear / disappear animation, native: the room's height (`y`) or width (`x`) animates with LayoutAnimation, so
 * what is below (or beside) follows in the same frame. Closed, it stays mounted, clipped to no size, hidden from the
 * screen reader and not touchable. Under the OS "reduce motion" setting (or a test run without animations) it opens and
 * closes at once.
 */
export const Collapse = ({ open, axis = 'x', from = 'left', className, onClosed, children }: CollapseProps) => {
	const still = useReducedMotion();
	// The room on screen lags `open` by one commit: the animation is configured in an effect, then the room moves, so a
	// render React throws away (StrictMode, a concurrent render) never configures one.
	const [shown, setShown] = useState(open);
	// `x` only: the close has landed, the room has dropped its height too (see `collapseNativeRoom`).
	const [landed, setLanded] = useState(!open);
	// react-doctor-disable-next-line react-doctor/no-derived-state-effect -- on purpose: see the lag above
	useEffect(() => {
		if (shown === open) {
			return;
		}
		if (axis === 'x' && open && landed) {
			// The height comes back at once (the room is still 0 wide: nothing shows), the width animates next commit.
			// oxlint-disable-next-line react/set-state-in-effect, react-doctor/no-adjust-state-on-prop-change -- two commits: the height, then the animated width
			setLanded(false);
			return;
		}
		if (!still) {
			LayoutAnimation.configureNext(LayoutAnimation.create(duration, 'easeInEaseOut', 'opacity'));
		}
		// oxlint-disable-next-line react/set-state-in-effect, react-doctor/no-derived-state -- the room moves one commit after LayoutAnimation is configured
		setShown(open);
	}, [open, shown, still, axis, landed]);
	// `onClosed` runs on our own clock (LayoutAnimation's end callback is not called on every platform): once per close
	// that ends closed; a reopen or an unmount before the end cancels it.
	const latest = useRef({ onClosed, still });
	useEffect(() => {
		latest.current = { onClosed, still };
	});
	const wasOpen = useRef(open);
	useEffect(() => {
		const closing = wasOpen.current && !open;
		wasOpen.current = open;
		if (!closing) {
			return;
		}
		const land = () => {
			setLanded(true);
			latest.current.onClosed?.();
		};
		if (latest.current.still) {
			land();
			return;
		}
		const timer = setTimeout(land, duration + frame);
		return () => clearTimeout(timer);
	}, [open]);
	return (
		<View
			accessibilityElementsHidden={!open}
			importantForAccessibility={open ? 'auto' : 'no-hide-descendants'}
			pointerEvents={open ? 'auto' : 'none'}
			// Yoga measures a row's children at their own width under `overflow: scroll`, at the room's (0) under `hidden`.
			style={axis === 'x' && !shown ? measureUnwrapped : undefined}
			className={cn(collapseNativeRoom(axis, from, shown, landed), className)}
		>
			{children}
		</View>
	);
};

export type { CollapseAxis, CollapseFrom, CollapseProps } from './collapse.contract';
