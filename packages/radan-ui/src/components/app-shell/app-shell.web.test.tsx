// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, expect, test, vi } from 'vitest';

import { AppShell } from './app-shell.web';

afterEach(cleanup);

/** A router's link: it owns its href, as `<Link to>` does. */
const Link = ({ to, ...props }: { to: string; children?: ReactNode }) => <a {...props} href={to} data-router />;

const Frame = ({ open = true, onToggle }: { open?: boolean; onToggle?: () => void }) => (
	<AppShell panelOpen={open}>
		<AppShell.Rail aria-label="Sections">
			<AppShell.Rail.Home aria-label="Example" render={<Link to="/" />}>
				E
			</AppShell.Rail.Home>
			<AppShell.Rail.Item aria-label="Orders, 3 to check" active render={<Link to="/orders" />}>
				<AppShell.Rail.Badge>3</AppShell.Rail.Badge>
			</AppShell.Rail.Item>
			<AppShell.Rail.Item aria-label="Settings" href="/settings" />
		</AppShell.Rail>
		<AppShell.Panel aria-label="Orders">
			<AppShell.Panel.Group>
				<AppShell.Panel.Title>Status</AppShell.Panel.Title>
				<AppShell.Panel.Item active render={<Link to="/orders/late" />}>
					<span>Late</span>
					<AppShell.Panel.Count>{0}</AppShell.Panel.Count>
				</AppShell.Panel.Item>
				<AppShell.Panel.Item active aria-current="true" render={<button type="button" />}>
					<span>Filter</span>
				</AppShell.Panel.Item>
			</AppShell.Panel.Group>
		</AppShell.Panel>
		<AppShell.Body>
			<AppShell.TopBar>
				<AppShell.PanelToggle aria-label="Side panel" onClick={onToggle} />
			</AppShell.TopBar>
			<AppShell.Main id="page">Page</AppShell.Main>
		</AppShell.Body>
	</AppShell>
);

test('the landmarks: two named navigations, the header, one main', () => {
	render(<Frame />);
	expect(screen.getAllByRole('navigation').map((nav) => nav.getAttribute('aria-label'))).toEqual([
		'Sections',
		'Orders',
	]);
	expect(screen.getByRole('banner')).toBeTruthy();
	expect(screen.getByRole('main').id).toBe('page');
});

test('the links are the router’s own, and the active one says so', () => {
	render(<Frame />);
	const rail = within(screen.getByRole('navigation', { name: 'Sections' }));
	const orders = rail.getByRole('link', { name: 'Orders, 3 to check' });
	expect(orders.getAttribute('href')).toBe('/orders');
	expect(orders.dataset.router).toBe('true');
	expect(orders.getAttribute('aria-current')).toBe('page');
	expect(rail.getByRole('link', { name: 'Settings' }).hasAttribute('aria-current')).toBe(false);
	expect(rail.getByRole('link', { name: 'Example' }).getAttribute('href')).toBe('/');
});

test('a group is named by its title, an entry can be a button with its own aria-current, a count of 0 shows', () => {
	render(<Frame />);
	const group = within(screen.getByRole('group', { name: 'Status' }));
	expect(group.getByRole('link', { name: 'Late 0' })).toBeTruthy();
	expect(group.getByRole('button', { name: 'Filter' }).getAttribute('aria-current')).toBe('true');
});

test('the toggle says the state it is given and controls the panel; the app decides', () => {
	const onToggle = vi.fn<() => void>();
	const { rerender } = render(<Frame onToggle={onToggle} />);
	const toggle = screen.getByRole('button', { name: 'Side panel' });
	const panel = screen.getByRole('navigation', { name: 'Orders' });
	expect(toggle.getAttribute('aria-expanded')).toBe('true');
	expect(toggle.getAttribute('aria-controls')).toBe(panel.id);
	fireEvent.click(toggle);
	expect(onToggle).toHaveBeenCalledOnce();
	expect(toggle.getAttribute('aria-expanded')).toBe('true');
	rerender(<Frame open={false} />);
	expect(toggle.getAttribute('aria-expanded')).toBe('false');
	expect(panel.className).toContain('invisible');
});

test('the tooltip shows the name on keyboard focus', async () => {
	render(<Frame />);
	fireEvent.focus(screen.getByRole('link', { name: 'Settings' }));
	expect((await screen.findByText('Settings')).dataset.slot).toBe('app-shell-tooltip');
});

test('the skeletons hold no landmark but the header, no link, no name and no text', () => {
	const { container } = render(
		<AppShell panelOpen={false}>
			<AppShell.Rail.Skeleton>
				<AppShell.Rail.Home.Skeleton />
				<AppShell.Rail.Item.Skeleton />
			</AppShell.Rail.Skeleton>
			<AppShell.Panel.Skeleton>
				<AppShell.Panel.Group.Skeleton>
					<AppShell.Panel.Title.Skeleton />
					<AppShell.Panel.Item.Skeleton>
						<AppShell.Panel.Count.Skeleton />
					</AppShell.Panel.Item.Skeleton>
				</AppShell.Panel.Group.Skeleton>
			</AppShell.Panel.Skeleton>
			<AppShell.Body>
				<AppShell.TopBar.Skeleton>
					<AppShell.PanelToggle.Skeleton />
				</AppShell.TopBar.Skeleton>
			</AppShell.Body>
		</AppShell>,
	);
	expect(container.querySelectorAll('nav, a, button, [aria-label], [role]')).toHaveLength(0);
	expect(container.textContent).toBe('');
	expect(container.querySelector('[data-slot=app-shell-panel]')?.className).toContain('invisible');
});

// Each of these on the frame would make it the containing block of the page's fixed elements.
test('no transform, contain, filter or will-change on the root and the body', () => {
	render(<Frame />);
	for (const slot of ['app-shell', 'app-shell-body']) {
		const classes = document.querySelector(`[data-slot=${slot}]`)!.className;
		expect(classes).not.toMatch(/transform|translate|scale|rotate|contain|filter|blur|will-change|perspective/);
	}
});
