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
};

export const MenuContext = createContext<MenuContextValue>({
	mode: 'dropdown',
	value: '',
	pick: () => {},
	close: () => {},
	run: (action) => action?.(),
	align: 'start',
});
export const useMenu = () => use(MenuContext);
