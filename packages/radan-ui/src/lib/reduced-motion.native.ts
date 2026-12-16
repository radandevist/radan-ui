import { useSyncExternalStore } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

// The OS "reduce motion" setting, read once and followed for the app's life: one listener for the whole app, shared by
// every native component that moves (Collapse, Disclosure's chevron, Tabs' reveal; the Bone's pulse once it moves here).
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
// A test run that turns animations off (`Platform.isDisableAnimations`, set by Detox / Espresso) counts as reduced motion:
// LayoutAnimation does not run there, so nothing may wait for its end.
const snapshot = () => reduced || Boolean(Platform.isDisableAnimations);

/** True while the OS asks for reduced motion (iOS Reduce Motion, Android Remove animations); follows it live. */
export const useReducedMotion = () => useSyncExternalStore(subscribe, snapshot);
