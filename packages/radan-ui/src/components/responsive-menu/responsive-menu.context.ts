import { createContext, use } from 'react';

import type { ResponsiveMenuAlign } from './responsive-menu.contract';

/** What every part reads: which surface it is drawn in (the root renders its children once per surface), and the choice. */
export type MenuContextValue = {
	mode: 'sheet' | 'dropdown';
	value: string;
	pick: (value: string) => void;
	close: () => void;
	align: ResponsiveMenuAlign;
};

export const MenuContext = createContext<MenuContextValue>({
	mode: 'dropdown',
	value: '',
	pick: () => {},
	close: () => {},
	align: 'start',
});
export const useMenu = () => use(MenuContext);

/** Provided by `Content` to the parts inside the sheet. */
export const SheetHandlersContext = createContext<object>({});
export const useSheetHandlers = () => use(SheetHandlersContext);

/** The `title` given to `Content`: names the surface and is what a bare `Title` draws. */
export const TitleContext = createContext('');
export const useTitle = () => use(TitleContext);
