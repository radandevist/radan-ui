// One media query for every menu on the page: a listener per menu would cost on a list of row menus.
const DESKTOP = '(min-width: 48rem)';
const listeners = new Set<() => void>();
let query: MediaQueryList | undefined;
const notify = () => {
	for (const listener of listeners) {
		listener();
	}
};
/** Read at the press, so a resized window is always right. jsdom has no `matchMedia`: a dropdown. */
export const isDesktop = () => window.matchMedia?.(DESKTOP).matches ?? true;
export const subscribeDesktop = (listener: () => void) => {
	if (listeners.size === 0) {
		query = window.matchMedia?.(DESKTOP);
		query?.addEventListener('change', notify);
	}
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
		if (listeners.size === 0) {
			query?.removeEventListener('change', notify);
			query = undefined;
		}
	};
};
/** The server cannot know the width: it says desktop, the client corrects it once hydrated. */
export const serverDesktop = () => true;
