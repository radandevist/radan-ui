import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { goBack } from './page-transition.back';
import type { Place } from './page-transition.contract';
import { beginPageTransition, installPageTransitions } from './page-transition.core';
import { resetMarksForTests } from './page-transition.marks';

// Browsers without the Navigation API: popstate is the traversal event (its own file: the install is module state).
const place = (path: string, index: number): Place => ({ path, index, overlay: false });
const location = { pathname: '/a', search: '' };
// The router's push: the URL changes, no popstate.
interface FakeHistory {
	pushState(state: null, title: string, url: string): void;
	replaceState(state: null, title: string, url: string): void;
}
// Like the native methods, they throw when called on anything but the history.
const navigateTo = (self: FakeHistory, url: string) => {
	if (self !== history) {
		throw new TypeError('Illegal invocation');
	}
	location.pathname = url;
};
const history: FakeHistory = {
	pushState(this: FakeHistory, _state: null, _title: string, url: string) {
		navigateTo(this, url);
	},
	replaceState(this: FakeHistory, _state: null, _title: string, url: string) {
		navigateTo(this, url);
	},
};
let visits = 0;
// A traversal the router sees: the URL changed.
const swipe = () => {
	location.search = `?${++visits}`;
	window.dispatchEvent(new Event('popstate'));
};
const begin = () => beginPageTransition(place('/a/1', 2), place('/a', 1));

beforeAll(() => {
	vi.stubGlobal('window', Object.assign(new EventTarget(), { location, history }));
	vi.stubGlobal('document', { documentElement: { dataset: {} }, startViewTransition: () => {} });
	vi.stubGlobal('matchMedia', () => ({ matches: false }));
	vi.stubGlobal('localStorage', { getItem: () => 'ios', setItem: () => {} });
	vi.stubGlobal('navigator', {
		userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)',
		maxTouchPoints: 5,
	});
	installPageTransitions();
});
afterEach(() => {
	vi.useRealTimers();
	resetMarksForTests();
});

describe('on popstate', () => {
	it('leaves a lone swipe to Safari', () => {
		swipe();
		expect(begin()).toBeUndefined();
	});

	it('keeps the mark of the arrow through a slow load (no expiry)', () => {
		vi.useFakeTimers();
		goBack({ canGoBack: true, back: () => {}, toParent: () => {} });
		swipe();
		vi.advanceTimersByTime(20_000);
		expect(begin()).toBe('back');
	});

	// Without the Navigation API nothing tells the arrow's traversal from a later swipe.
	it('lends the mark to a later swipe (arrow, popstate, 1.6 s, popstate)', () => {
		vi.useFakeTimers();
		goBack({ canGoBack: true, back: () => {}, toParent: () => {} });
		swipe();
		vi.advanceTimersByTime(1600);
		swipe();
		expect(begin()).toBe('back');
	});

	it('ignores a popstate that keeps pathname and search (hash only, Safari load): it never leaves a traversal behind', () => {
		window.dispatchEvent(new Event('popstate'));
		expect(beginPageTransition(place('/a', 1), place('/a/1', 2))).toBe('push');
	});

	it('still lets the arrow through when a hash popstate arrives meanwhile', () => {
		goBack({ canGoBack: true, back: () => {}, toParent: () => {} });
		swipe();
		window.dispatchEvent(new Event('popstate'));
		expect(begin()).toBe('back');
	});

	it('counts a swipe back to a URL the router pushed away from (boot /a, push /a/1, swipe back)', () => {
		window.history.pushState(null, '', '/a/1');
		location.pathname = '/a';
		window.dispatchEvent(new Event('popstate'));
		expect(begin()).toBeUndefined();
	});

	it('survives a detached pushState call (a router flushes with `this` undefined)', () => {
		const { pushState } = window.history;
		expect(() => pushState(null, '', '/a/1')).not.toThrow();
	});
});
