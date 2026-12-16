import { useSyncExternalStore } from 'react';
import { AccessibilityInfo, View } from 'react-native';

import { cn } from '../../lib/cn';
import type { BoneProps } from './bone.contract';
import { bone } from './bone.variants';

// The OS "reduce motion" setting, read once and followed for the app's life: one listener for every bone on screen.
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

// One per real element, hidden from assistive tech, never given text or a role. The pulse stops while the OS asks
// for reduced motion (the web's `motion-reduce:animate-none`).
export const Bone = ({ className }: BoneProps) => (
	<View
		accessibilityElementsHidden
		importantForAccessibility="no-hide-descendants"
		className={cn(bone, useReducedMotion() && 'animate-none', className)}
	/>
);

export type { BoneProps } from './bone.contract';
