import { createContext, type RefObject, use, useSyncExternalStore } from 'react';

import { type PanelStore, useSelect } from './add-panel.store';

/** The store of the choices: created once, never changes, so reading it re-renders nobody. */
export const StoreContext = createContext<PanelStore | null>(null);
export const useStore = () => {
	const store = use(StoreContext);
	if (!store) {
		throw new Error('An AddPanel part must be inside <AddPanel>');
	}
	return store;
};

/** The actions that need the application's callbacks. It changes when the application re-renders the panel. */
export type PanelData = {
	/** The scrolling box of the list, to bring it back to the top when the list changes. */
	scrollRef: RefObject<HTMLDivElement | null>;
	/** The box changed: the search follows once the typing has paused. */
	search: (query: string) => void;
	/** « Try again ». */
	retry: () => void;
	/** Asks to close: it asks « Leave without adding? » first when choices are not saved. True when it closed. */
	close: () => boolean;
	/** Leaves for good, whatever is chosen. */
	leave: () => void;
	/** « Stay » (also Escape on the window): the window closes, and a leave requested by the app's router is reset. */
	stay: () => void;
	confirm: () => void;
	/** The frame of the picture slots. */
	pictureFrame: 'circle' | 'square';
};
export const DataContext = createContext<PanelData | null>(null);
export const useData = () => {
	const data = use(DataContext);
	if (!data) {
		throw new Error('An AddPanel part must be inside <AddPanel>');
	}
	return data;
};

/** The answer on the list is for another query than the box holds: the typing waits or the request is on its way. */
export const usePending = () =>
	useSelect(useStore(), (state) => state.query.trim() !== state.asked.trim() && state.status !== 'error');

// From `md` the panel is a drawer on the right and the chips have room for three: the same breakpoint as its CSS.
const wide = '(min-width: 768px)';
const query = () => globalThis.matchMedia?.(wide);
const subscribeWide = (notify: () => void) => {
	const media = query();
	media?.addEventListener('change', notify);
	return () => media?.removeEventListener('change', notify);
};
/** Whether the screen is `md` or wider. Without `matchMedia` (a test, a server) it is. */
export const useWide = () =>
	useSyncExternalStore(
		subscribeWide,
		() => query()?.matches ?? true,
		() => true,
	);

/** After a press removes the focused row: the focus goes to its neighbour, else to the search box. */
export const focusAround = (removed: Element) => {
	const next = removed.nextElementSibling ?? removed.previousElementSibling;
	const target =
		next instanceof HTMLElement && next.matches('button') ? next : next?.querySelector<HTMLElement>('button:enabled');
	if (target) {
		target.focus();
	} else {
		focusSearch(removed);
	}
};

/**
 * The focus goes back to the search box of the panel that holds `inside`. On a touch screen with `quiet`, to the panel
 * itself: a keyboard that rises on its own is not what a press on « Remove all » asked for.
 */
export const focusSearch = (inside: Element, quiet = false) => {
	const dialog = inside.closest<HTMLElement>('[role="dialog"]');
	if (quiet && globalThis.matchMedia?.('(pointer: coarse)')?.matches) {
		dialog?.focus();
		return;
	}
	dialog?.querySelector<HTMLElement>('input')?.focus();
};

/** The focus goes to the first thing that `selector` finds in `inside`, else to the search box. */
export const focusFirst = (inside: Element | null | undefined, selector: string) => {
	const target = inside?.querySelector<HTMLElement>(selector);
	if (target) {
		target.focus();
	} else if (inside) {
		focusSearch(inside);
	}
};
