import { createContext, useContext } from 'react';

import type { TabsVariant } from './tabs.contract';

/** The list's variant, read by its tabs, counts and skeletons so no part repeats it. */
export const TabsVariantContext = createContext<TabsVariant>('underline');
export const useTabsVariant = () => useContext(TabsVariantContext);
