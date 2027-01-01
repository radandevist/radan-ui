import { createContext, use } from 'react';

import type { ResponsiveMenuAlign } from './responsive-menu.contract';

/** What every part reads: which surface it is drawn in (the root renders its children once per surface), and the choice. */
export type MenuContextValue = {
	mode: 'sheet' | 'dropdown';
	value: string;
	pick: (value: string) => void;
	close: () => void;
	/** Closes the menu, then runs `action` once it is closed (focus already back on the trigger). */
	run: (action?: () => void) => void;
	align: ResponsiveMenuAlign;
	/** Native: the sheet opened a moment ago and is still rising (a touch that began now is the second tap of a double tap). */
	rising?: (at: number) => boolean;
};

/** A pointer press that began less than this after the opening is the second tap of a double tap: it is ignored (web and native). */
export const RISE_MS = 350;

export const MenuContext = createContext<MenuContextValue>({
	mode: 'dropdown',
	value: '',
	pick: () => {},
	close: () => {},
	run: (action) => action?.(),
	align: 'start',
});
export const useMenu = () => use(MenuContext);
