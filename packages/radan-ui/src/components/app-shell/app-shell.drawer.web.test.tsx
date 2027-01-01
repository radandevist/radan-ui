// @vitest-environment jsdom
import { act, cleanup, createEvent, fireEvent, render, screen, within } from '@testing-library/react';
import { useState, type ReactNode } from 'react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { ResponsiveMenu } from '../responsive-menu/responsive-menu.web';
import { edgeMayStart, EDGE_ZONE, shouldOpen } from './app-shell.drawer';
import { AppShell } from './app-shell.web';

// jsdom has no media queries: a phone-sized window that says so, and never reduced motion.
beforeEach(() => {
	vi.stubGlobal('matchMedia', (query: string) => ({
		matches: query.includes('max-width'),
		addEventListener: () => {},
		removeEventListener: () => {},
	}));
});
afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
});

const Host = ({ start = true, edgeSwipe }: { start?: boolean; edgeSwipe?: boolean }) => {
	const [open, setOpen] = useState(start);
	return (
		<AppShell>
			<button type="button" onClick={() => setOpen(true)}>
				Menu
			</button>
			<AppShell.Drawer open={open} onOpenChange={setOpen} aria-label="Navigation" edgeSwipe={edgeSwipe}>
				<AppShell.Rail aria-label="Sections">
					<AppShell.Rail.Item aria-label="Orders" href="/orders" />
					<AppShell.Rail.Item aria-label="Preview" render={<button type="button" />} />
				</AppShell.Rail>
				<AppShell.Panel aria-label="Orders">
					<AppShell.Panel.Group>
						<AppShell.Panel.Title>Status</AppShell.Panel.Title>
						<AppShell.Panel.Item href="/orders/late">
							<span>Late</span>
						</AppShell.Panel.Item>
					</AppShell.Panel.Group>
				</AppShell.Panel>
			</AppShell.Drawer>
		</AppShell>
	);
};

test('closed: nothing is drawn', () => {
	render(<Host start={false} />);
	expect(screen.queryByRole('dialog')).toBeNull();
	expect(screen.queryByRole('link')).toBeNull();
});

test('open: a named dialog with the same rail and panel, lines of 44 px', async () => {
	render(<Host />);
	const drawer = await screen.findByRole('dialog', { name: 'Navigation' });
	expect(within(drawer).getByRole('navigation', { name: 'Sections' })).toBeTruthy();
	expect(within(drawer).getByRole('navigation', { name: 'Orders' })).toBeTruthy();
	expect(within(drawer).getByRole('link', { name: 'Late' }).className).toContain('h-11');
	expect(within(drawer).getByRole('link', { name: 'Orders' }).className).toContain('size-11');
	// The frame's own ids are not repeated.
	expect(drawer.querySelector('nav[id]')).toBeNull();
});

test('a link closes it, a button leaves it open', async () => {
	render(<Host />);
	const drawer = await screen.findByRole('dialog');
	fireEvent.click(within(drawer).getByRole('button', { name: 'Preview' }));
	expect(screen.getByRole('dialog')).toBeTruthy();
	fireEvent.click(within(drawer).getByRole('link', { name: 'Late' }));
	await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
});

test('Escape closes it and gives the focus back to the button that opened it', async () => {
	render(<Host start={false} />);
	const menu = screen.getByRole('button', { name: 'Menu' });
	menu.focus();
	fireEvent.click(menu);
	await screen.findByRole('dialog');
	fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' });
	await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
	expect(document.activeElement).toBe(menu);
});

test('the close button is named by the app', async () => {
	render(<Host />);
	expect(await screen.findByRole('button', { name: 'Close' })).toBeTruthy();
});

test('a CloseWatcher closes it (the Android Back), and is let go of; no history entry is written', async () => {
	const watchers: { onclose: (() => void) | null; destroy: () => void }[] = [];
	vi.stubGlobal(
		'CloseWatcher',
		class {
			onclose: (() => void) | null = null;
			destroy = vi.fn<() => void>();
			constructor() {
				watchers.push(this);
			}
		},
	);
	const before = history.length;
	render(<Host />);
	await screen.findByRole('dialog');
	expect(watchers).toHaveLength(1);
	expect(history.length).toBe(before);
	act(() => watchers[0]?.onclose?.());
	await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
	expect(watchers[0]?.destroy).toHaveBeenCalled();
});

test('without CloseWatcher it still opens and closes', async () => {
	render(<Host />);
	await screen.findByRole('dialog');
	fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' });
	await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
});

test('the edge swipe only starts on a bare touch near the edge', () => {
	expect(EDGE_ZONE).toBe(24);
	document.body.innerHTML =
		'<p id="text">x</p><a id="link" href="/">l</a><input id="range" type="range"><div role="slider" id="s"></div>';
	const get = (id: string) => document.getElementById(id);
	expect(edgeMayStart(get('text'))).toBe(true);
	for (const id of ['link', 'range', 's']) {
		expect(edgeMayStart(get(id))).toBe(false);
	}
	// A confirmation that is open: the swipe leaves the screen to it.
	document.body.insertAdjacentHTML('beforeend', '<div role="alertdialog"></div>');
	expect(edgeMayStart(get('text'))).toBe(false);
	document.body.innerHTML = '';
});

test('past 35 % or a flick to the right it opens; a tap or a flick back does not', () => {
	expect(shouldOpen(120, 300, 0)).toBe(true);
	expect(shouldOpen(60, 300, 0)).toBe(false);
	expect(shouldOpen(30, 300, 0.8)).toBe(true);
	expect(shouldOpen(200, 300, -0.8)).toBe(false);
	expect(shouldOpen(2, 300, 0.9)).toBe(false);
});

// A pointer event with its time set by hand (from 1000 ms: React reads a 0 as no time): no real time, so a busy machine cannot turn this test red.
const fireAt = (type: 'pointerDown' | 'pointerMove' | 'pointerUp', init: PointerEventInit, t: number) => {
	const event = createEvent[type](type === 'pointerDown' ? document.body : window, init);
	Object.defineProperty(event, 'timeStamp', { value: 1000 + t });
	fireEvent(type === 'pointerDown' ? document.body : window, event);
};

// Moves are [time in ms, x in px]; the touch goes down at 8 px and 0 ms.
test.each([
	[
		'a fast swipe, let go at once: it opens',
		[
			[10, 30],
			[30, 100],
		],
		31,
		true,
	],
	[
		'a fast swipe, then stopped 150 ms before the release: it stays shut',
		[
			[10, 30],
			[30, 100],
		],
		180,
		false,
	],
	[
		'a stall of 105 ms, then one move that carries the way: it opens',
		[
			[8, 20],
			[113, 100],
		],
		116,
		true,
	],
] as const)('edge swipe: %s', async (_name, moves, release, opens) => {
	// jsdom has no layout: a drawer 1000 px wide, so 92 px is far from 35 % of it.
	vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(1000);
	render(<Host start={false} />);
	const p = { pointerId: 1, isPrimary: true, button: 0, pointerType: 'touch', clientY: 300 };
	fireAt('pointerDown', { ...p, clientX: 8 }, 0);
	for (const [t, x] of moves) {
		fireAt('pointerMove', { ...p, clientX: x }, t);
	}
	fireAt('pointerUp', { ...p, clientX: moves.at(-1)?.[1] ?? 0 }, release);
	// The settle is real time (250 ms), the gesture is not.
	await new Promise((resolve) => setTimeout(resolve, 400));
	expect(screen.queryByRole('dialog') !== null).toBe(opens);
	vi.restoreAllMocks();
});

const Actions = ({ children }: { children: ReactNode }) => (
	<ResponsiveMenu>
		<ResponsiveMenu.Trigger>Actions</ResponsiveMenu.Trigger>
		<ResponsiveMenu.Content title="Actions of Mia">{children}</ResponsiveMenu.Content>
	</ResponsiveMenu>
);

test('the drawer closes on a link item of a menu inside it, and not on a disabled link or a plain action', async () => {
	const Host = () => {
		const [shown, setShown] = useState(true);
		return (
			<AppShell.Drawer open={shown} onOpenChange={setShown} aria-label="Navigation">
				<Actions>
					<ResponsiveMenu.Item render={<a href="#mia" />}>
						<ResponsiveMenu.Item.Label>Open</ResponsiveMenu.Item.Label>
					</ResponsiveMenu.Item>
					<ResponsiveMenu.Item render={<a href="#no" />} disabled>
						<ResponsiveMenu.Item.Label>Closed</ResponsiveMenu.Item.Label>
					</ResponsiveMenu.Item>
					<ResponsiveMenu.Item>
						<ResponsiveMenu.Item.Label>Plain</ResponsiveMenu.Item.Label>
					</ResponsiveMenu.Item>
				</Actions>
			</AppShell.Drawer>
		);
	};
	render(<Host />);
	await screen.findByRole('dialog', { name: 'Navigation' });
	const drawer = () => document.querySelector('[role=dialog][aria-label=Navigation]');
	const openMenu = async () => {
		fireEvent.click(screen.getAllByRole('button', { name: 'Actions' }).at(-1) ?? document.body);
		await screen.findByRole('dialog', { name: 'Actions of Mia', hidden: true });
	};
	const settle = () => new Promise((resolve) => setTimeout(resolve, 50));
	await openMenu();
	fireEvent.click(screen.getByRole('button', { name: /Plain/ }));
	await settle();
	expect(drawer()).not.toBeNull();
	await openMenu();
	fireEvent.click(document.querySelector('a[href="#no"]') ?? document.body);
	await settle();
	expect(drawer()).not.toBeNull();
	// The disabled link left the menu open: the next link is in it.
	fireEvent.click(document.querySelector('a[href="#mia"]') ?? document.body);
	await vi.waitFor(() => expect(drawer()).toBeNull());
});
