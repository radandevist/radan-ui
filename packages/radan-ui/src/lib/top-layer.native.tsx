import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';

// A React Native Modal is a window of its own, drawn over the app's root view: what must lie over everything (the toast
// stack) has to be drawn inside the topmost window. The root `<Toaster />` publishes its stack here, and every Modal the
// library opens (the Sheet) carries a `<TopLayer />`: only the newest layer draws it, so it never shows twice.
let content: ReactNode = null;
let layers: symbol[] = [];
const listeners = new Set<() => void>();
const notify = () => {
	for (const listener of listeners) {
		listener();
	}
};
const subscribe = (listener: () => void) => {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
};

/** Sets what the topmost layer draws (`null` to draw nothing). */
export const publishTopLayer = (node: ReactNode) => {
	content = node;
	notify();
};

/**
 * Registers a layer while mounted and says whether it is the topmost one. `base` registers under every other layer (the
 * app's root, which may mount after a Modal); the others stack in mount order.
 */
export const useTopLayer = (base = false) => {
	const [id] = useState(() => Symbol('layer'));
	useEffect(() => {
		layers = base ? [id, ...layers] : [...layers, id];
		notify();
		return () => {
			layers = layers.filter((layer) => layer !== id);
			notify();
		};
	}, [id, base]);
	return useSyncExternalStore(
		subscribe,
		() => layers.at(-1) === id,
		() => false,
	);
};

/** Draws the published content when it is the topmost layer: put one in every Modal. */
export const TopLayer = () => {
	const top = useTopLayer();
	const node = useSyncExternalStore(
		subscribe,
		() => content,
		() => null,
	);
	return top ? node : null;
};
