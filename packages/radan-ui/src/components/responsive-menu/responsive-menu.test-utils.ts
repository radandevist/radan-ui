import { act } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';

// jsdom applies no CSS and has no `matchMedia`: the window's width is a stub the test turns (a phone, or a desktop).
let desktop = true;
const listeners = new Set<() => void>();

/** Call once per file: a desktop window before each test, the stub gone after it. */
export const stubWindow = () => {
	beforeEach(() => {
		desktop = true;
		listeners.clear();
		vi.stubGlobal('matchMedia', (media: string) => ({
			media,
			get matches() {
				return desktop;
			},
			addEventListener: (_type: string, listener: () => void) => listeners.add(listener),
			removeEventListener: (_type: string, listener: () => void) => listeners.delete(listener),
		}));
	});
	afterEach(() => {
		vi.unstubAllGlobals();
	});
};

/** Resizes the window across `md`, as the browser does: the media query tells every listener. */
export const setDesktop = (next: boolean) => {
	if (next === desktop) {
		return;
	}
	desktop = next;
	act(() => {
		for (const listener of listeners) {
			listener();
		}
	});
};
export const listenerCount = () => listeners.size;
