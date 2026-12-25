import { createContext } from 'react';

/** What the root tells its parts: the state of the panel, and the id the toggle controls. */
export const AppShellContext = createContext({ panelOpen: true, panelId: '' });

/** The id a title takes to name its group, and how it says it is there: a group without a title points at nothing. */
export const PanelGroupContext = createContext<{ titleId?: string; setTitled: (titled: boolean) => void }>({
	setTitled: () => {},
});
