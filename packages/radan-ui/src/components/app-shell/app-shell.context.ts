import { createContext } from 'react';

/** What the root tells its parts: the state of the panel, and the id the toggle controls. */
export const AppShellContext = createContext({ panelOpen: true, panelId: '' });

/** The id of the title that names the group it is in. */
export const PanelGroupContext = createContext<string | undefined>(undefined);
