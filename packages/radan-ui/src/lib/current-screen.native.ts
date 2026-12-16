import { createContext, useContext } from 'react';

// Whether the screen around a component is the one on screen: `PageStack` keeps earlier screens mounted (hidden) and
// draws the leaving one during a change; outside a `PageStack` everything is current. Here, not in page-transition, so
// a component that only reads it (the Sheet) does not pull the stack in.
export const CurrentScreen = createContext(true);

/** True while the component's screen is the current one of its `PageStack` (always true outside one). */
export const useIsCurrentScreen = () => useContext(CurrentScreen);
