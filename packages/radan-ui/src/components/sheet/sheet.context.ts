import { createContext, use } from 'react';

/** Provided by `Sheet`: closes it (a swipe down ends here). */
export const SheetContext = createContext<{ close: () => void }>({ close: () => {} });
export const useSheet = () => use(SheetContext);

/** Provided by `Content` to the parts inside: the drag zones' handlers and the `title` a bare `Title` draws. */
export const SheetPartsContext = createContext<{ handlers: object; title: string }>({ handlers: {}, title: '' });
export const useSheetParts = () => use(SheetPartsContext);

/** Whether a part sits inside `Sheet.Header`: the header is the drag zone, the part adds none of its own. */
export const SheetInHeaderContext = createContext(false);
export const useInSheetHeader = () => use(SheetInHeaderContext);
