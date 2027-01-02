import { createContext, use, type RefObject } from 'react';

import type { ResponsiveMenuAlign } from './responsive-menu.contract';

/** What every part of `Content` reads. */
export type MenuContextValue = {
	mode: 'sheet' | 'dropdown';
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

export type RootContextValue = {
	surface: 'sheet' | 'dropdown';
	menu: MenuContextValue;
	sheetOpen: boolean;
	close: (open: boolean) => void;
	sheetId: string;
	desktop: boolean;
	opener: RefObject<HTMLElement | null>;
};
export const RootContext = createContext<RootContextValue | null>(null);
export const useRoot = () =>
	// SAFETY: only drawn inside the root.
	use(RootContext) as RootContextValue;
