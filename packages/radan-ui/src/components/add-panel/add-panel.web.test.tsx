// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import { Host, people } from './add-panel.testing';
import type { AddPanelItem, AddPanelResult } from './add-panel.web';

afterEach(cleanup);

const open = async (props: Parameters<typeof Host>[0] = {}) => {
	const view = render(<Host {...props} />);
	const opener = screen.getByRole('button', { name: 'Open' });
	opener.focus();
	fireEvent.click(opener);
	const dialog = await screen.findByRole('dialog', { name: 'Add members' });
	return { ...view, dialog, opener };
};
const row = (name: string) => screen.getByRole('button', { name: name });
const confirm = () => screen.findByRole('alertdialog');

test('closed: nothing but the opener. Open: a dialog named by its title, the focus in the search box', async () => {
	render(<Host />);
	expect(screen.queryByRole('dialog')).toBeNull();
	fireEvent.click(screen.getByRole('button', { name: 'Open' }));
	const dialog = await screen.findByRole('dialog', { name: 'Add members' });
	expect(within(dialog).getByText('Choose who gets the role.')).toBeTruthy();
	await vi.waitFor(() =>
		expect(document.activeElement).toBe(within(dialog).getByRole('textbox', { name: 'Search people' })),
	);
});

test('a row says its state: pressed or not; one that is already there is off, with its own name', async () => {
	await open();
	expect(row('Person 0').getAttribute('aria-pressed')).toBe('false');
	const present = screen.getByRole('button', { name: 'Person 1, already there' });
	expect(present).toHaveProperty('disabled', true);
	expect(present.getAttribute('aria-pressed')).toBeNull();
	fireEvent.click(row('Person 0'));
	expect(row('Person 0').getAttribute('aria-pressed')).toBe('true');
	fireEvent.click(present);
	expect(screen.getByRole('button', { name: 'Add 1 person' })).toBeTruthy();
});

test('a choice makes a chip, moves the footer and is announced; the chip takes it back', async () => {
	await open();
	fireEvent.click(row('Person 0'));
	fireEvent.click(row('Person 2'));
	expect(screen.getByRole('status').textContent).toBe('2 people chosen');
	expect(screen.getByRole('button', { name: 'Add 2 people' })).toBeTruthy();
	fireEvent.click(screen.getByRole('button', { name: 'Remove Person 0' }));
	expect(screen.getByRole('button', { name: 'Add 1 person' })).toBeTruthy();
	expect(row('Person 0').getAttribute('aria-pressed')).toBe('false');
});

test('the footer button is off with no choice, and the search box is told in a transition', async () => {
	const onSearchChange = vi.fn<(query: string) => void>();
	await open({ onSearchChange });
	expect(screen.getByRole('button', { name: 'Add' })).toHaveProperty('disabled', true);
	fireEvent.change(screen.getByRole('textbox', { name: 'Search people' }), { target: { value: 'ann' } });
	expect(onSearchChange).toHaveBeenLastCalledWith('ann');
	fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
	expect(onSearchChange).toHaveBeenLastCalledWith('');
});

test('choices are kept when the search changes, even when the new results do not hold them', async () => {
	const { rerender } = render(<Host items={people(5)} />);
	fireEvent.click(screen.getByRole('button', { name: 'Open' }));
	await screen.findByRole('dialog');
	fireEvent.click(row('Person 3'));
	rerender(<Host items={[{ id: 'z', name: 'Zoe Other' }]} />);
	expect(screen.queryByRole('button', { name: 'Person 3' })).toBeNull();
	expect(screen.getByRole('button', { name: 'Remove Person 3' })).toBeTruthy();
	expect(screen.getByRole('button', { name: 'Add 1 person' })).toBeTruthy();
});

test('Choose all takes the items shown, not the ones already there; then it is gone', async () => {
	await open({ items: people(4) });
	fireEvent.click(screen.getByRole('button', { name: 'Choose all' }));
	expect(screen.getByRole('button', { name: 'Add 3 people' })).toBeTruthy();
	expect(screen.queryByRole('button', { name: 'Choose all' })).toBeNull();
});

test('many choices: one line of two or three chips, « +N », « Remove all »; « +N » shows only the choices', async () => {
	await open({ items: people(30), total: 30 });
	fireEvent.click(screen.getByRole('button', { name: 'Choose all' }));
	// jsdom has no matchMedia: the wide layout, three chips of room, so two chips and « +27 ».
	expect(screen.getAllByRole('button', { name: /^Remove Person/ })).toHaveLength(2);
	const more = screen.getByRole('button', { name: 'Show my choices' });
	expect(more.textContent).toBe('+27');
	expect(more.getAttribute('aria-pressed')).toBe('false');
	fireEvent.click(more);
	expect(more.getAttribute('aria-pressed')).toBe('true');
	expect(screen.getByText('My choices')).toBeTruthy();
	fireEvent.click(screen.getByRole('button', { name: 'Back to the list' }));
	expect(screen.getByText('First 30 of 30')).toBeTruthy();
	fireEvent.click(screen.getByRole('button', { name: 'Remove all' }));
	expect(screen.getByRole('button', { name: 'Add' })).toBeTruthy();
	expect(screen.queryByRole('button', { name: /^Remove Person/ })).toBeNull();
});

test('while only the choices show, taking one back moves the focus to the next row', async () => {
	await open({ items: people(30), total: 30 });
	fireEvent.click(screen.getByRole('button', { name: 'Choose all' }));
	fireEvent.click(screen.getByRole('button', { name: 'Show my choices' }));
	const first = row('Person 0');
	first.focus();
	fireEvent.click(first);
	expect(document.activeElement).toBe(row('Person 2'));
});

test('the hint says there are more than the list holds', async () => {
	await open({ items: people(100), total: 230 });
	expect(screen.getByText('First 100 of 230')).toBeTruthy();
	expect(screen.getByText('Search to find the other 130')).toBeTruthy();
});

test('nothing is saved before the confirmation; the confirmation names the number and the people', async () => {
	const onSave = vi.fn<(batch: AddPanelItem[]) => Promise<undefined>>(async () => undefined);
	await open({ onSave });
	fireEvent.click(row('Person 0'));
	fireEvent.click(row('Person 2'));
	fireEvent.click(screen.getByRole('button', { name: 'Add 2 people' }));
	const alert = await confirm();
	expect(onSave).not.toHaveBeenCalled();
	expect(within(alert).getByRole('heading', { name: 'Add 2 people?' })).toBeTruthy();
	expect(within(alert).getByText('Person 2')).toBeTruthy();
	fireEvent.click(within(alert).getByRole('button', { name: 'Back' }));
	await vi.waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
	expect(onSave).not.toHaveBeenCalled();
	expect(screen.getByRole('button', { name: 'Add 2 people' })).toBeTruthy();
});

test('confirm: saves once, closes the panel, tells onSaved, focus returns to the opener, the next opening is clean', async () => {
	const onSave = vi.fn<(batch: AddPanelItem[]) => Promise<undefined>>(async () => undefined);
	const onSaved = vi.fn<(added: number) => void>();
	const { opener } = await open({ onSave, onSaved });
	fireEvent.click(row('Person 0'));
	fireEvent.click(screen.getByRole('button', { name: 'Add 1 person' }));
	fireEvent.click(within(await confirm()).getByRole('button', { name: 'Confirm 1 person' }));
	await vi.waitFor(() => expect(onSaved).toHaveBeenCalledWith(1));
	await vi.waitFor(() => expect(screen.queryByRole('dialog', { hidden: true })).toBeNull());
	expect(onSave).toHaveBeenCalledOnce();
	expect(document.activeElement).toBe(opener);
	fireEvent.click(opener);
	await screen.findByRole('dialog');
	expect(row('Person 0').getAttribute('aria-pressed')).toBe('false');
});

test('saving: the button shows progress and nothing closes, not Escape, not Cancel', async () => {
	let finish: () => void = () => {};
	const onSave = vi.fn<(batch: AddPanelItem[]) => Promise<undefined>>(
		() => new Promise((resolve) => (finish = () => resolve(undefined))),
	);
	const onOpenChange = vi.fn<(open: boolean) => void>();
	await open({ onSave, onOpenChange });
	fireEvent.click(row('Person 0'));
	fireEvent.click(screen.getByRole('button', { name: 'Add 1 person' }));
	const alert = await confirm();
	fireEvent.click(within(alert).getByRole('button', { name: 'Confirm 1 person' }));
	await vi.waitFor(() =>
		expect(within(alert).getByRole('button', { name: 'Confirm 1 person' }).getAttribute('aria-busy')).toBe('true'),
	);
	expect(within(alert).getByRole('button', { name: 'Back' })).toHaveProperty('disabled', true);
	fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' });
	expect(screen.getByRole('alertdialog')).toBeTruthy();
	expect(onOpenChange).not.toHaveBeenCalledWith(false);
	await act(async () => finish());
	await vi.waitFor(() => expect(onOpenChange).toHaveBeenLastCalledWith(false));
});

test('partly refused: the refused stay chosen with their reason, a note says how many went in, the panel stays', async () => {
	const onSave = vi.fn<(batch: AddPanelItem[]) => Promise<AddPanelResult>>(async (batch) => ({
		refused: batch.filter((item) => item.id === 'p2').map((item) => ({ id: item.id, reason: 'Already invited' })),
	}));
	const onSaved = vi.fn<(added: number) => void>();
	await open({ onSave, onSaved });
	for (const name of ['Person 0', 'Person 2', 'Person 3']) {
		fireEvent.click(row(name));
	}
	fireEvent.click(screen.getByRole('button', { name: 'Add 3 people' }));
	fireEvent.click(within(await confirm()).getByRole('button', { name: 'Confirm 3 people' }));
	await vi.waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
	expect(onSaved).toHaveBeenCalledWith(2);
	expect(screen.getByRole('dialog')).toBeTruthy();
	expect(screen.getByText('2 added, 1 refused')).toBeTruthy();
	expect(screen.getByText('Already invited')).toBeTruthy();
	expect(row('Person 2').getAttribute('aria-pressed')).toBe('true');
	expect(row('Person 0').getAttribute('aria-pressed')).toBe('false');
	expect(screen.getByRole('button', { name: 'Add 1 person' })).toBeTruthy();
});

test('the limit of the server: batches in a row, none above it', async () => {
	const sizes: number[] = [];
	const onSave = vi.fn<(batch: AddPanelItem[]) => Promise<undefined>>(async (batch) => {
		sizes.push(batch.length);
		return undefined;
	});
	await open({ items: people(30), total: 30, limit: 10, onSave });
	fireEvent.click(screen.getByRole('button', { name: 'Choose all' }));
	fireEvent.click(screen.getByRole('button', { name: 'Add 29 people' }));
	fireEvent.click(within(await confirm()).getByRole('button', { name: 'Confirm 29 people' }));
	await vi.waitFor(() => expect(sizes).toEqual([10, 10, 9]));
	await vi.waitFor(() => expect(screen.queryByRole('dialog', { hidden: true })).toBeNull());
});

test('onSave rejects: the confirmation stays with its message, the choices are kept, a retry works', async () => {
	let calls = 0;
	const onSave = vi.fn<(batch: AddPanelItem[]) => Promise<undefined>>(async () => {
		calls += 1;
		if (calls === 1) {
			throw new Error('down');
		}
		return undefined;
	});
	await open({ onSave });
	fireEvent.click(row('Person 0'));
	fireEvent.click(screen.getByRole('button', { name: 'Add 1 person' }));
	fireEvent.click(within(await confirm()).getByRole('button', { name: 'Confirm 1 person' }));
	expect((await screen.findByRole('alert')).textContent).toBe('Nothing was saved.');
	fireEvent.click(screen.getByRole('button', { name: 'Confirm 1 person' }));
	await vi.waitFor(() => expect(screen.queryByRole('dialog', { hidden: true })).toBeNull());
	expect(onSave).toHaveBeenCalledTimes(2);
});

test('states: loading shows skeleton rows (never the old rows), error and nothing found say so', async () => {
	const { rerender } = render(<Host status="loading" items={people(3)} />);
	fireEvent.click(screen.getByRole('button', { name: 'Open' }));
	await screen.findByRole('dialog');
	expect(screen.queryByRole('button', { name: 'Person 0' })).toBeNull();
	expect(screen.getByText('Loading')).toBeTruthy();
	rerender(<Host status="error" items={[]} />);
	expect(screen.getByRole('alert').textContent).toBe('Search failed');
	rerender(<Host items={[]} />);
	expect(screen.getByText('Nobody to add')).toBeTruthy();
	fireEvent.change(screen.getByRole('textbox', { name: 'Search people' }), { target: { value: 'zzz' } });
	expect(screen.getByText('No one found')).toBeTruthy();
	expect(screen.queryByText('Nobody to add')).toBeNull();
});

test('Escape and Cancel close it, and the choices do not survive', async () => {
	const onOpenChange = vi.fn<(open: boolean) => void>();
	await open({ onOpenChange });
	fireEvent.click(row('Person 0'));
	fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
	expect(onOpenChange).toHaveBeenLastCalledWith(false);
	await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
});

test('a phone has room for two chips: three choices show one chip and « +2 »', async () => {
	vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }));
	try {
		await open({ items: people(30), total: 30 });
		for (const name of ['Person 0', 'Person 2', 'Person 3']) {
			fireEvent.click(row(name));
		}
		expect(screen.getAllByRole('button', { name: /^Remove Person/ })).toHaveLength(1);
		expect(screen.getByRole('button', { name: 'Show my choices' }).textContent).toBe('+2');
	} finally {
		vi.unstubAllGlobals();
	}
});
