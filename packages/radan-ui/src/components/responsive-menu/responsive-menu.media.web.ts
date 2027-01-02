// One media listener for every menu, added once, on the first subscription.
const DESKTOP = '(min-width: 48rem)';
const listeners = new Set<() => void>();
let listening = false;
// Read at the press. No `matchMedia` (jsdom): a dropdown.
export const isDesktop = () => window.matchMedia?.(DESKTOP).matches ?? true;
export const subscribeDesktop = (listener: () => void) => {
	if (!listening) {
		listening = true;
		window.matchMedia?.(DESKTOP).addEventListener('change', () => {
			for (const notify of listeners) {
				notify();
			}
		});
	}
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
};
