// oxlint-disable-next-line anti-slop/no-unsafe-dictionary-type -- the router's search is app-typed; the adapter only reads the keys the app declares
export type SearchRecord = Record<string, unknown>;

/**
 * What `createPageTransitions` takes. Every option is about your routes, which only your app knows.
 * @platform web
 */
export type PageTransitionsOptions = {
	/**
	 * What a top-level screen is: a section of your menu. A move between two of them fades (Material) or does nothing
	 * (iPhone); a move to a deeper screen pushes. It gets `{ path, screen }`.
	 * @default 'a path of one segment at most, and no screen of its own'
	 */
	isTopLevel?: (place: { path: string; screen?: string }) => boolean;
	/**
	 * Search params that make one path several phone screens, e.g. `['section']` for `/settings?section=profile`. A change of
	 * their value is a change of screen, so it pushes and goes back like a page.
	 * @default []
	 */
	screenParams?: readonly string[];
	/**
	 * Whether this search has a full-screen overlay open (a notification sheet). It opens as a push and closes as a back.
	 * @default 'never'
	 */
	// oxlint-disable-next-line anti-slop/no-unsafe-dictionary-type -- see SearchRecord
	overlay?: (search: SearchRecord) => boolean;
};

export type EarlyOfferStatus = 'untested' | 'ok' | 'no-pending-component' | 'shape-mismatch';
export type Health = { earlyOffer: EarlyOfferStatus; reason?: string };

/** The state of the private-internals contract. Also published on `window.__radanUiPageTransitions`. */
export type ReportEarlyOffer = (status: Exclude<EarlyOfferStatus, 'untested'>, reason?: string) => void;
