import type { Via } from './page-transition.contract';

// What the router cannot tell the adapter, each read once by the next transition (`take`): a browser that already
// animated a back (`hasUAVisualTransition` on the navigate event: no second transition), a history traversal
// (popstate), a traversal the app started itself (the arrow, the sheet's close) and the arrow's fallback to the parent.
// Document-wide on purpose: one document, one history. The two app marks hold the token (a counter, 0 = unarmed) of
// the call that armed them, so a cleanup can only undo its own mark, never one a later concurrent back re-armed.
const pending = { browserAnimated: false, traversal: false, appStarted: 0, toParent: 0 };
let tokens = 0;

/** Reads and clears the flags: a navigation that gets no transition must not leave them to the next one. */
export const take = (): Via & { browserAnimated: boolean; appStarted: boolean } => {
	const seen = { ...pending, appStarted: pending.appStarted > 0, toParent: pending.toParent > 0 };
	pending.browserAnimated = pending.traversal = false;
	pending.appStarted = pending.toParent = 0;
	return seen;
};

/** For tests only: the flags are module state, one document. */
export const resetMarksForTests = () => void take();

/** The back arrow with no earlier entry replaces the page with its parent: that navigation is a back, not a push. Returns the mark's token. */
export const markBackToParent = () => (pending.toParent = ++tokens);

/** A history traversal the app starts itself (the arrow, the sheet's close): it gets the app transition even on iOS. Returns the mark's token. */
export const markAppTraversal = () => (pending.appStarted = ++tokens);

/** Drops the parent mark `markBackToParent` returned, unless a later call re-armed it (then the later one owns it). With no token it does nothing, as before tokens existed. */
export const clearBackToParent = (token?: number) => {
	if (token !== undefined && pending.toParent === token) {
		pending.toParent = 0;
	}
};

/** Drops the app mark `markAppTraversal` returned, unless a later call re-armed it (then the later one owns it). With no token it does nothing, as before tokens existed. */
export const clearMarks = (token?: number) => {
	if (token !== undefined && pending.appStarted === token) {
		pending.appStarted = 0;
	}
};

const where = () => (window.location ? window.location.pathname + window.location.search : undefined);

/** The browser listeners that arm the flags above. Call once, only where view transitions exist. */
export const listenForTraversals = () => {
	let last = where();
	// The URL on screen after every navigation, the router's pushes and replaces included, not only after popstates.
	for (const method of ['pushState', 'replaceState'] as const) {
		const original = window.history?.[method];
		if (original) {
			window.history[method] = (...args: Parameters<History[typeof method]>) => {
				// Bound to the history, not to `this`: a router flushes with a detached call.
				const result = original.apply(window.history, args);
				last = where();
				return result;
			};
		}
	}
	window.addEventListener(
		'popstate',
		() => {
			const now = where();
			// The router ignores a popstate that keeps pathname + search (a hash change, Safari's load popstate): it would
			// never reach `take()`, so it must not arm `traversal` (a stale one is dropped unless the app's own back is pending).
			if (now !== undefined && now === last) {
				pending.traversal &&= pending.appStarted > 0;
				return;
			}
			last = now;
			pending.traversal = true;
		},
		true,
	);
	// The Navigation API (Chrome, Safari 18.2+): a push or a replace is never a traversal, whatever popstate said before.
	window.navigation?.addEventListener('navigate', (e) => {
		if (e.navigationType !== 'traverse') {
			pending.traversal = false;
		}
		// A user gesture (a swipe, the browser's button) is not the app's `history.back()`: a mark whose back did nothing is stale.
		if (e.userInitiated && e.navigationType === 'traverse') {
			pending.appStarted = 0;
		}
		if (e.hasUAVisualTransition) {
			pending.browserAnimated = true;
		}
	});
};
