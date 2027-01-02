import { act } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';

// jsdom applies no CSS and has no `matchMedia`: the window's width is a stub the test turns (a phone, or a desktop).
// One media query object for the whole file: the menus add their one listener to it once, on the first menu drawn.
let desktop = true;
let added = 0;
const listeners = new Set<() => void>();
const query = {
	get matches() {
		return desktop;
	},
	addEventListener: (_type: string, listener: () => void) => {
		added += 1;
		listeners.add(listener);
	},
};

/** Call once per file: a desktop window before each test, the stub gone after it. */
export const stubWindow = () => {
	beforeEach(() => {
		desktop = true;
		vi.stubGlobal('matchMedia', () => query);
	});
	afterEach(() => {
		vi.unstubAllGlobals();
	});
};

/** Resizes the window across `md`, as the browser does: the media query tells its listeners. */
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
/** How many media listeners the menus added since the file began. */
export const listenersAdded = () => added;
