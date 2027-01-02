import { createContext, use, type RefObject } from 'react';

import type { ResponsiveMenuAlign } from './responsive-menu.contract';

/** What every part of `Content` reads: which surface it is drawn in (chosen at the press), and the choice. */
export type MenuContextValue = {
	mode: 'sheet' | 'dropdown';
	/** A choice menu (`value` and `onChange`) wraps its options in a radio group; a menu of actions does not. */
	choice: boolean;
	value: string;
	pick: (value: string) => void;
	close: () => void;
	/** Closes the menu, then runs `action` once it is closed (focus already back on the trigger). */
	run: (action?: () => void) => void;
	align: ResponsiveMenuAlign;
	/** Sheet, web and native: a press that began at `at` (the event's time stamp) came less than `RISE_MS` after the opening. Absent in the dropdown. */
	rising?: (at: number) => boolean;
};

/** A pointer press that began less than this after the opening is the second tap of a double tap: it is ignored (web and native). */
export const RISE_MS = 350;

export const MenuContext = createContext<MenuContextValue>({
	mode: 'dropdown',
	choice: true,
	value: '',
	pick: () => {},
	close: () => {},
	run: (action) => action?.(),
	align: 'start',
});
export const useMenu = () => use(MenuContext);

/** What `Trigger` and `Content` share, above the surface. */
export type RootContextValue = {
	/** The surface of the current or last opening, chosen at the press: only this one is mounted. */
	surface: 'sheet' | 'dropdown';
	dropdown: MenuContextValue;
	sheet: MenuContextValue;
	sheetOpen: boolean;
	setSheetOpen: (open: boolean) => void;
	/** The same element always: the focus comes back to it. */
	triggerRef: RefObject<HTMLButtonElement | null>;
	/** The id of the sheet, for the trigger's `aria-controls`. */
	sheetId: string;
	/** From `md` up (shared media query): the press opens the dropdown, else the sheet. */
	desktop: boolean;
};
export const RootContext = createContext<RootContextValue | null>(null);
export const useRoot = () => {
	const root = use(RootContext);
	if (!root) {
		throw new Error('ResponsiveMenu.Trigger and ResponsiveMenu.Content go inside ResponsiveMenu.');
	}
	return root;
};

// One media query for every menu on the page: a listener per menu would cost on a list of row menus.
const DESKTOP = '(min-width: 48rem)';
const listeners = new Set<() => void>();
let query: MediaQueryList | undefined;
const notify = () => {
	for (const listener of listeners) {
		listener();
	}
};
/** Read at the press, so a resized window is always right. jsdom has no `matchMedia`: a dropdown. */
export const isDesktop = () => window.matchMedia?.(DESKTOP).matches ?? true;
export const subscribeDesktop = (listener: () => void) => {
	if (listeners.size === 0) {
		query = window.matchMedia?.(DESKTOP);
		query?.addEventListener('change', notify);
	}
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
		if (listeners.size === 0) {
			query?.removeEventListener('change', notify);
			query = undefined;
		}
	};
};
/** The server cannot know the width: it says desktop, the client corrects it once hydrated. */
export const serverDesktop = () => true;
