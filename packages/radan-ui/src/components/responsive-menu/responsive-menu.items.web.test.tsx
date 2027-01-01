// @vitest-environment jsdom
import { cleanup, createEvent, fireEvent, render, screen, within } from '@testing-library/react';
import { useState, type ReactNode } from 'react';
import { afterEach, expect, test, vi } from 'vitest';

import { AlertDialog } from '../alert-dialog/alert-dialog.web';
import type { ResponsiveMenuProps } from './responsive-menu.contract';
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

test('types: plain props stay extendable, and only a choice takes value with onChange', () => {
	// Before the actions form these compiled, and must still: extend, Omit and spread the choice props.
	interface Wrapped extends ResponsiveMenuProps {
		extra?: string;
	}
	const picked: Omit<ResponsiveMenuProps, 'children'> = { value: 'a', onChange: () => {} };
	const wrapped: Wrapped = { value: 'a', onChange: (value) => value.length, children: null };
	expect(wrapped.onChange('x')).toBe(1);
	expect(
		<ResponsiveMenu {...picked}>
			<ResponsiveMenu.Trigger>x</ResponsiveMenu.Trigger>
		</ResponsiveMenu>,
	).toBeTruthy();
});

test.each(modes)(
	'%s: a double press runs the action once, and a reopened menu never runs an older one',
	async (mode) => {
		const onSelect = vi.fn<() => void>();
		render(
			<Menu>
				<ResponsiveMenu.Item onSelect={onSelect}>
					<ResponsiveMenu.Item.Label>Delete</ResponsiveMenu.Item.Label>
				</ResponsiveMenu.Item>
			</Menu>,
		);
		await open(mode);
		const row = screen.getByRole(mode === 'sheet' ? 'button' : 'menuitem', { name: /Delete/, hidden: true });
		// Two presses in the same tick, then a third while the menu leaves.
		fireEvent.click(row);
		fireEvent.click(row);
		fireEvent.click(row);
		await new Promise((resolve) => setTimeout(resolve, 30));
		expect(onSelect).toHaveBeenCalledTimes(1);
		// Reopen at once and dismiss: nothing runs.
		fireEvent.click(trigger(mode));
		await screen.findByRole(mode === 'sheet' ? 'dialog' : 'menu', { hidden: true });
		fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' });
		await new Promise((resolve) => setTimeout(resolve, 150));
		expect(onSelect).toHaveBeenCalledTimes(1);
	},
);

test.each(modes)('%s: the action still runs when the menu unmounts on the press', async (mode) => {
	const onSelect = vi.fn<() => void>();
	const Host = () => {
		const [shown, setShown] = useState(true);
		if (!shown) {
			return null;
		}
		return (
			// eslint-disable-next-line -- the press removes the whole menu (a list refreshed)
			<div
				onClickCapture={(event) =>
					event.target instanceof Element && event.target.closest('[data-slot=responsive-menu-item]') && setShown(false)
				}
			>
				<Menu>
					<ResponsiveMenu.Item onSelect={onSelect}>
						<ResponsiveMenu.Item.Label>Remove row</ResponsiveMenu.Item.Label>
					</ResponsiveMenu.Item>
				</Menu>
			</div>
		);
	};
	render(<Host />);
	await open(mode);
	press(mode, /Remove row/);
	await vi.waitFor(() => expect(onSelect).toHaveBeenCalledTimes(1));
});

test.each(modes)(
	'%s: data-*, aria-* and handlers land on the item; aria-describedby only with a description',
	async (mode) => {
		render(
			<Menu>
				<ResponsiveMenu.Item data-testid="item-edit" aria-label="Edit Mia">
					<ResponsiveMenu.Item.Label>Edit</ResponsiveMenu.Item.Label>
				</ResponsiveMenu.Item>
				<ResponsiveMenu.Item data-testid="item-del">
					<ResponsiveMenu.Item.Label>Delete</ResponsiveMenu.Item.Label>
					<ResponsiveMenu.Item.Description>Owner only</ResponsiveMenu.Item.Description>
				</ResponsiveMenu.Item>
			</Menu>,
		);
		await open(mode);
		const edit = screen.getByTestId('item-edit');
		expect(edit.getAttribute('aria-label')).toBe('Edit Mia');
		expect(edit.hasAttribute('aria-describedby')).toBe(false);
		await vi.waitFor(() => expect(screen.getByTestId('item-del').hasAttribute('aria-describedby')).toBe(true));
	},
);

test('sheet: groups are drawn with their heading and named by it', async () => {
	render(
		<Menu>
			<ResponsiveMenu.Group>
				<ResponsiveMenu.Heading>Export list</ResponsiveMenu.Heading>
				<ResponsiveMenu.Item>
					<ResponsiveMenu.Item.Label>CSV</ResponsiveMenu.Item.Label>
				</ResponsiveMenu.Item>
			</ResponsiveMenu.Group>
			<ResponsiveMenu.Group>
				<ResponsiveMenu.Heading>Export stats</ResponsiveMenu.Heading>
				<ResponsiveMenu.Item>
					<ResponsiveMenu.Item.Label>CSV</ResponsiveMenu.Item.Label>
				</ResponsiveMenu.Item>
			</ResponsiveMenu.Group>
		</Menu>,
	);
	const dialog = await open('sheet');
	expect(within(dialog).getByRole('group', { name: 'Export list' })).toBeTruthy();
	expect(within(dialog).getByRole('group', { name: 'Export stats' })).toBeTruthy();
});

test('a choice menu keeps its presses inside only for its trigger: the pressable row is not pressed by a pick', async () => {
	const onDocument = vi.fn<() => void>();
	document.addEventListener('click', onDocument);
	render(
		<ResponsiveMenu value="a" onChange={() => {}}>
			<ResponsiveMenu.Trigger>Actions</ResponsiveMenu.Trigger>
			<ResponsiveMenu.Content title="Pick">
				<ResponsiveMenu.Option value="b">
					<ResponsiveMenu.Option.Label>Bee</ResponsiveMenu.Option.Label>
				</ResponsiveMenu.Option>
			</ResponsiveMenu.Content>
		</ResponsiveMenu>,
	);
	fireEvent.click(trigger('sheet'));
	fireEvent.click(await screen.findByRole('button', { name: /Bee/ }));
	document.removeEventListener('click', onDocument);
	expect(onDocument).toHaveBeenCalled();
});

test.each(modes)('%s: a link item press stays inside a menu of actions, disabled or not', async (mode) => {
	const onParent = vi.fn<() => void>();
	render(
		// eslint-disable-next-line -- a test parent
		<div onClick={onParent}>
			<Menu>
				<ResponsiveMenu.Item render={<a href="#mia" />}>
					<ResponsiveMenu.Item.Label>Open</ResponsiveMenu.Item.Label>
				</ResponsiveMenu.Item>
				<ResponsiveMenu.Item render={<a href="#no" />} disabled>
					<ResponsiveMenu.Item.Label>Closed</ResponsiveMenu.Item.Label>
				</ResponsiveMenu.Item>
			</Menu>
		</div>,
	);
	await open(mode);
	for (const link of document.querySelectorAll('a[data-slot=responsive-menu-item]')) {
		fireEvent.click(link);
	}
	expect(onParent).not.toHaveBeenCalled();
});

test('a handler on the item is not taken: onSelect is the only way, and a disabled item runs nothing', async () => {
	const onSelect = vi.fn<() => void>();
	render(
		<Menu>
			<ResponsiveMenu.Item
				disabled
				onSelect={onSelect}
				// @ts-expect-error handlers other than onSelect are not typed
				onClick={onSelect}
			>
				<ResponsiveMenu.Item.Label>Locked</ResponsiveMenu.Item.Label>
			</ResponsiveMenu.Item>
			{/* @ts-expect-error nor is title */}
			<ResponsiveMenu.Item title="x">
				<ResponsiveMenu.Item.Label>Titled</ResponsiveMenu.Item.Label>
			</ResponsiveMenu.Item>
		</Menu>,
	);
	await open('sheet');
	fireEvent.click(screen.getByRole('button', { name: /Locked/ }));
	await new Promise((resolve) => setTimeout(resolve, 30));
	expect(onSelect).not.toHaveBeenCalled();
});

test('trigger: a held Enter (key repeat) is swallowed before it can open again', () => {
	render(
		<Menu>
			<ResponsiveMenu.Item>
				<ResponsiveMenu.Item.Label>Delete</ResponsiveMenu.Item.Label>
			</ResponsiveMenu.Item>
		</Menu>,
	);
	const onKey = vi.fn<() => void>();
	const wrapper = trigger('sheet').parentElement ?? document.body;
	wrapper.addEventListener('keydown', onKey);
	const allowed = fireEvent.keyDown(trigger('sheet'), { key: 'Enter', repeat: true });
	wrapper.removeEventListener('keydown', onKey);
	// A repeat is swallowed before it can act again.
	expect(allowed).toBe(false);
	expect(onKey).not.toHaveBeenCalled();
});

// jsdom stamps events with the wall clock; a browser stamps them on the `performance.now()` clock the menu reads.
const pointerDown = (target: Element) => {
	const event = createEvent.pointerDown(target);
	Object.defineProperty(event, 'timeStamp', { value: performance.now() });
	fireEvent(target, event);
};

const Pick = ({ onPick }: { onPick: (value: string) => void }) => (
	<ResponsiveMenu value="a" onChange={onPick}>
		<ResponsiveMenu.Trigger>Actions</ResponsiveMenu.Trigger>
		<ResponsiveMenu.Content title="Pick">
			<ResponsiveMenu.Option value="b">
				<ResponsiveMenu.Option.Label>Bee</ResponsiveMenu.Option.Label>
			</ResponsiveMenu.Option>
		</ResponsiveMenu.Content>
	</ResponsiveMenu>
);

test('sheet: a pointer press that began less than 350 ms after the opening is ignored, a later one counts', async () => {
	const onPick = vi.fn<(value: string) => void>();
	render(<Pick onPick={onPick} />);
	await open('sheet');
	const bee = screen.getByRole('button', { name: /Bee/ });
	pointerDown(bee);
	fireEvent.click(bee, { detail: 1 });
	expect(onPick).not.toHaveBeenCalled();
	await new Promise((resolve) => setTimeout(resolve, 400));
	pointerDown(bee);
	fireEvent.click(bee, { detail: 1 });
	expect(onPick).toHaveBeenCalledTimes(1);
});

test('sheet: a keyboard or screen reader click works at once, with no pointer', async () => {
	const onPick = vi.fn<(value: string) => void>();
	render(<Pick onPick={onPick} />);
	await open('sheet');
	const bee = screen.getByRole('button', { name: /Bee/ });
	pointerDown(bee);
	fireEvent.click(bee, { detail: 0 });
	expect(onPick).toHaveBeenCalledTimes(1);
});

const typeAhead = (target: Element, text: string) => {
	for (const key of text) {
		fireEvent.keyDown(target, { key });
	}
};

test('sheet: type-ahead goes to the first match, repeated letters cycle, and a field keeps its letters', async () => {
	render(
		<Menu>
			<input aria-label="Filter" />
			{['Per 1', 'Per 2', 'Per 3', 'Pop'].map((name) => (
				<ResponsiveMenu.Item key={name}>
					<ResponsiveMenu.Item.Label>{name}</ResponsiveMenu.Item.Label>
				</ResponsiveMenu.Item>
			))}
		</Menu>,
	);
	const dialog = await open('sheet');
	typeAhead(dialog, 'per');
	expect(document.activeElement?.textContent).toBe('Per 1');
	// A new word: the first letter again goes on to the next row that starts with it.
	await new Promise((resolve) => setTimeout(resolve, 1100));
	typeAhead(dialog, 'p');
	expect(document.activeElement?.textContent).toBe('Per 2');
	await new Promise((resolve) => setTimeout(resolve, 1100));
	// The same letter twice cycles, one row per press, as in the dropdown.
	typeAhead(dialog, 'pp');
	expect(document.activeElement?.textContent).toBe('Pop');
	// In a field, the letters are the field's.
	const field = screen.getByRole('textbox', { name: 'Filter' });
	field.focus();
	fireEvent.keyDown(field, { key: 'o' });
	expect(document.activeElement).toBe(field);
});

test('sheet: a pointer press on another option while the sheet leaves picks nothing more', async () => {
	const onPick = vi.fn<(value: string) => void>();
	render(
		<ResponsiveMenu value="a" onChange={onPick}>
			<ResponsiveMenu.Trigger>Actions</ResponsiveMenu.Trigger>
			<ResponsiveMenu.Content title="Pick">
				<ResponsiveMenu.Option value="b">
					<ResponsiveMenu.Option.Label>Bee</ResponsiveMenu.Option.Label>
				</ResponsiveMenu.Option>
				<ResponsiveMenu.Option value="c">
					<ResponsiveMenu.Option.Label>Cee</ResponsiveMenu.Option.Label>
				</ResponsiveMenu.Option>
			</ResponsiveMenu.Content>
		</ResponsiveMenu>,
	);
	await open('sheet');
	await new Promise((resolve) => setTimeout(resolve, 400));
	const bee = screen.getByRole('button', { name: /Bee/ });
	const cee = screen.getByRole('button', { name: /Cee/ });
	pointerDown(bee);
	fireEvent.click(bee, { detail: 1 });
	// The sheet is leaving: the second press lands on another row.
	pointerDown(cee);
	fireEvent.click(cee, { detail: 1 });
	expect(onPick.mock.calls).toEqual([['b']]);
});
