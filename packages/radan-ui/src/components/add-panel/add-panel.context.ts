import { createContext, type RefObject, use, useSyncExternalStore } from 'react';

import type { AddPanelItem, AddPanelStatus } from './add-panel.contract';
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

/** What the application gives, and the actions that need its callbacks. It changes when the application re-renders the panel. */
export type PanelData = {
	items: readonly AddPanelItem[];
	total: number;
	status: AddPanelStatus;
	/** The query the items answer, when the application says it. */
	itemsFor: string | undefined;
	/** The items that are already there: a choice among them is not one any more. */
	present: ReadonlySet<string>;
	/** The scrolling box of the list, to bring it back to the top when the list changes. */
	scrollRef: RefObject<HTMLDivElement | null>;
	search: (query: string) => void;
	/** Asks to close: it asks « Leave without adding? » first when choices are not saved. True when it closed. */
	close: () => boolean;
	/** Leaves for good, whatever is chosen. */
	leave: () => void;
	confirm: () => void;
};
export const DataContext = createContext<PanelData | null>(null);
export const useData = () => {
	const data = use(DataContext);
	if (!data) {
		throw new Error('An AddPanel part must be inside <AddPanel>');
	}
	return data;
};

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

/** The items answer another query than the box holds: the app has not answered yet (or answers out of order). */
export const usePending = () => {
	const { itemsFor } = useData();
	return useSelect(useStore(), (state) => itemsFor !== undefined && itemsFor.trim() !== state.query.trim());
};

/** After a press removes the focused row or chip: the focus goes to its neighbour, else to the search box. */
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
