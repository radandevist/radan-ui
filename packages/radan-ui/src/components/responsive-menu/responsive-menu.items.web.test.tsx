// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { useState, type ReactNode } from 'react';
import { afterEach, expect, test, vi } from 'vitest';

import { AlertDialog } from '../alert-dialog/alert-dialog.web';
import { ResponsiveMenu } from './responsive-menu.web';

afterEach(cleanup);

// Both surfaces render their trigger (a CSS media query hides one): the dropdown's comes first in the DOM.
const trigger = (mode: 'sheet' | 'dropdown') => {
	const [dropdown, sheet] = screen.getAllByRole('button', { name: 'Actions' });
	return (mode === 'sheet' ? sheet : dropdown) ?? document.body;
};
const open = async (mode: 'sheet' | 'dropdown') => {
	fireEvent.click(trigger(mode));
	return mode === 'sheet' ? await screen.findByRole('dialog') : await screen.findByRole('menu', { hidden: true });
};
const press = (mode: 'sheet' | 'dropdown', name: RegExp | string) =>
	fireEvent.click(screen.getByRole(mode === 'sheet' ? 'button' : 'menuitem', { name, hidden: true }));

const Menu = ({ children, side }: { children: ReactNode; side?: 'top' | 'bottom' }) => (
	<ResponsiveMenu>
		<ResponsiveMenu.Trigger>Actions</ResponsiveMenu.Trigger>
		<ResponsiveMenu.Content title="Actions of Mia" side={side}>
			<ResponsiveMenu.Title />
			{children}
		</ResponsiveMenu.Content>
	</ResponsiveMenu>
);

const modes = ['sheet', 'dropdown'] as const;

test('types: a value without onChange is refused, an action menu takes neither', () => {
	// @ts-expect-error a choice needs both `value` and `onChange`
	const refused = <ResponsiveMenu value="a">x</ResponsiveMenu>;
	// @ts-expect-error and `onChange` alone is as wrong
	const alone = <ResponsiveMenu onChange={() => {}}>x</ResponsiveMenu>;
	expect([refused, alone]).toHaveLength(2);
});

test.each(modes)('%s: an item runs onSelect once, after the menu has closed', async (mode) => {
	const seen: string[] = [];
	const onSelect = vi.fn<() => void>(() => {
		seen.push(`${document.querySelectorAll('[data-slot=responsive-menu-content][data-open]').length} open`);
	});
	render(
		<Menu>
			<ResponsiveMenu.Item onSelect={onSelect}>
				<ResponsiveMenu.Item.Label>Edit</ResponsiveMenu.Item.Label>
			</ResponsiveMenu.Item>
		</Menu>,
	);
	await open(mode);
	expect(document.querySelectorAll('[data-slot=responsive-menu-content][data-open]')).toHaveLength(1);
	press(mode, /Edit/);
	await vi.waitFor(() => expect(onSelect).toHaveBeenCalledTimes(1));
	expect(seen).toEqual(['0 open']);
	await new Promise((resolve) => setTimeout(resolve, 50));
	expect(onSelect).toHaveBeenCalledTimes(1);
	await vi.waitFor(() => expect(document.activeElement).toBe(trigger(mode)));
});

test.each(modes)('%s: an action that opens an AlertDialog keeps the focus in the dialog', async (mode) => {
	const Host = () => {
		const [asking, setAsking] = useState(false);
		return (
			<>
				<Menu>
					<ResponsiveMenu.Item onSelect={() => setAsking(true)}>
						<ResponsiveMenu.Item.Label>Delete</ResponsiveMenu.Item.Label>
					</ResponsiveMenu.Item>
				</Menu>
				<AlertDialog open={asking} onOpenChange={setAsking}>
					<AlertDialog.Content>
						<AlertDialog.Title>Delete Mia?</AlertDialog.Title>
						<AlertDialog.Description>It cannot be undone.</AlertDialog.Description>
						<AlertDialog.Actions>
							<AlertDialog.Close>Back</AlertDialog.Close>
						</AlertDialog.Actions>
					</AlertDialog.Content>
				</AlertDialog>
			</>
		);
	};
	render(<Host />);
	await open(mode);
	press(mode, /Delete/);
	const dialog = await screen.findByRole('alertdialog');
	await new Promise((resolve) => setTimeout(resolve, 100));
	expect(dialog.contains(document.activeElement)).toBe(true);
});

test.each(modes.flatMap((mode) => [{}, { ctrlKey: true }, { metaKey: true }].map((init) => [mode, init] as const)))(
	'%s: a link item is a real link and a click %j reaches the browser uncancelled',
	async (mode, init) => {
		const onSelect = vi.fn<() => void>();
		render(
			<Menu>
				<ResponsiveMenu.Item render={<a href="/users/mia" />} onSelect={onSelect}>
					<ResponsiveMenu.Item.Label>Open</ResponsiveMenu.Item.Label>
				</ResponsiveMenu.Item>
			</Menu>,
		);
		await open(mode);
		const link = document.querySelector<HTMLAnchorElement>('a[data-slot=responsive-menu-item]');
		expect(link?.getAttribute('href')).toBe('/users/mia');
		const event = new MouseEvent('click', { bubbles: true, cancelable: true, ...init });
		link?.dispatchEvent(event);
		expect(event.defaultPrevented).toBe(false);
		await vi.waitFor(() => expect(onSelect).toHaveBeenCalledTimes(1));
	},
);

test.each(modes)(
	'%s: a disabled item is reached by the keyboard, read with its reason and does nothing',
	async (mode) => {
		const onSelect = vi.fn<() => void>();
		render(
			<Menu>
				<ResponsiveMenu.Item disabled onSelect={onSelect} render={<a href="/x" />}>
					<ResponsiveMenu.Item.Label>Delete</ResponsiveMenu.Item.Label>
					<ResponsiveMenu.Item.Description>Owner only</ResponsiveMenu.Item.Description>
				</ResponsiveMenu.Item>
			</Menu>,
		);
		const surface = await open(mode);
		const row = document.querySelector<HTMLElement>('[data-slot=responsive-menu-item]');
		expect(row?.getAttribute('aria-disabled')).toBe('true');
		expect(row?.hasAttribute('disabled')).toBe(false);
		const description = row?.getAttribute('aria-describedby') ?? '';
		expect(document.getElementById(description)?.textContent).toBe('Owner only');
		row?.focus();
		expect(document.activeElement).toBe(row);
		const event = new MouseEvent('click', { bubbles: true, cancelable: true });
		row?.dispatchEvent(event);
		expect(event.defaultPrevented).toBe(true);
		await new Promise((resolve) => setTimeout(resolve, 50));
		expect(onSelect).not.toHaveBeenCalled();
		expect(surface.isConnected).toBe(true);
	},
);

test.each(modes)('%s: a press inside a pressable row never runs the row click', async (mode) => {
	const onRow = vi.fn<() => void>();
	const onSelect = vi.fn<() => void>();
	render(
		// eslint-disable-next-line -- a test row
		<div onClick={onRow} onKeyDown={onRow}>
			<Menu>
				<ResponsiveMenu.Item onSelect={onSelect}>
					<ResponsiveMenu.Item.Label>Edit</ResponsiveMenu.Item.Label>
				</ResponsiveMenu.Item>
			</Menu>
		</div>,
	);
	await open(mode);
	press(mode, /Edit/);
	await vi.waitFor(() => expect(onSelect).toHaveBeenCalledTimes(1));
	expect(onRow).not.toHaveBeenCalled();
	fireEvent.keyDown(trigger(mode), { key: 'Enter' });
	expect(onRow).not.toHaveBeenCalled();
});

test('dropdown: side="top" opens above the trigger', async () => {
	render(
		<Menu side="top">
			<ResponsiveMenu.Item>
				<ResponsiveMenu.Item.Label>Edit</ResponsiveMenu.Item.Label>
			</ResponsiveMenu.Item>
		</Menu>,
	);
	await open('dropdown');
	expect(document.querySelector('[data-side]')?.getAttribute('data-side')).toBe('top');
});

test('a danger item and the parts of an item', async () => {
	render(
		<Menu>
			<ResponsiveMenu.Item tone="danger">
				<ResponsiveMenu.Item.Icon>
					<svg data-testid="glyph" />
				</ResponsiveMenu.Item.Icon>
				<ResponsiveMenu.Item.Label>Delete</ResponsiveMenu.Item.Label>
				<ResponsiveMenu.Item.Meta>Del</ResponsiveMenu.Item.Meta>
			</ResponsiveMenu.Item>
		</Menu>,
	);
	const dialog = await open('sheet');
	const row = within(dialog).getByRole('button', { name: /Delete/ });
	expect(row.getAttribute('data-tone')).toBe('danger');
	expect(within(row).getByTestId('glyph')).toBeTruthy();
	expect(within(row).getByText('Del')).toBeTruthy();
});

const hundred = Array.from({ length: 100 }, (_, i) => `Person ${String(i + 1).padStart(3, '0')}`);

test('sheet: a list of 100 types ahead to the row that starts with the letters', async () => {
	render(
		<Menu>
			{hundred.map((name) => (
				<ResponsiveMenu.Item key={name}>
					<ResponsiveMenu.Item.Label>{name}</ResponsiveMenu.Item.Label>
				</ResponsiveMenu.Item>
			))}
		</Menu>,
	);
	const dialog = await open('sheet');
	for (const key of 'person 07') {
		fireEvent.keyDown(dialog, { key });
	}
	expect(document.activeElement?.textContent).toBe('Person 070');
});

test('dropdown: a list of 100 types ahead too', async () => {
	render(
		<Menu>
			{hundred.map((name) => (
				<ResponsiveMenu.Item key={name}>
					<ResponsiveMenu.Item.Label>{name}</ResponsiveMenu.Item.Label>
				</ResponsiveMenu.Item>
			))}
		</Menu>,
	);
	const menu = await open('dropdown');
	for (const key of 'person 09') {
		fireEvent.keyDown(menu, { key });
	}
	await vi.waitFor(() => expect(menu.querySelector('[data-highlighted]')?.textContent).toBe('Person 090'));
});

test('100 rows with a menu each: closed menus mount no item and stay cheap', () => {
	const mounted = vi.fn<() => void>();
	const Probe = () => {
		mounted();
		return <ResponsiveMenu.Item.Label>Edit</ResponsiveMenu.Item.Label>;
	};
	const started = performance.now();
	render(
		<ul>
			{Array.from({ length: 100 }, (_, i) => (
				<li key={i}>
					<Menu>
						<ResponsiveMenu.Item>
							<Probe />
						</ResponsiveMenu.Item>
						<ResponsiveMenu.Item>
							<Probe />
						</ResponsiveMenu.Item>
					</Menu>
				</li>
			))}
		</ul>,
	);
	const elapsed = performance.now() - started;
	expect(mounted).not.toHaveBeenCalled();
	// Two buttons per menu (one per surface) and nothing else.
	expect(document.querySelectorAll('li *').length).toBeLessThanOrEqual(100 * 4);
	expect(elapsed).toBeLessThan(3000);
});
