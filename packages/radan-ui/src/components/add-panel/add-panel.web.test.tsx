// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, expect, test, vi } from 'vitest';

import { Host, people, serverOf, Words } from './add-panel.testing';
import {
	AddPanel,
	type AddPanelItem,
	type AddPanelResult,
	type AddPanelSearchFn,
	type AddPanelSearchResult,
} from './add-panel.web';

afterEach(cleanup);

/** Opens the panel and waits for the first answer (the skeleton is gone), unless the search never answers. */
const open = async (props: Parameters<typeof Host>[0] = {}, waits = true) => {
	const view = render(<Host {...props} />);
	const opener = screen.getByRole('button', { name: 'Open' });
	opener.focus();
	fireEvent.click(opener);
	const dialog = await screen.findByRole('dialog', { name: 'Add members' });
	if (waits) {
		await vi.waitFor(() => expect(screen.queryByText('Loading')).toBeNull());
	}
	return { ...view, dialog, opener };
};
const row = (name: string) => screen.getByRole('button', { name: name });
const confirm = () => screen.findByRole('alertdialog');
const box = () => screen.getByRole('textbox', { name: 'Search people' });
const type = (text: string) => fireEvent.change(box(), { target: { value: text } });

type Call = {
	query: string;
	signal: AbortSignal;
	resolve: (answer: AddPanelSearchResult) => void;
	reject: () => void;
};
/** A search that answers when the test says so: every call is kept. */
const controlled = () => {
	const calls: Call[] = [];
	const search: AddPanelSearchFn = (query, { signal }) =>
		new Promise((resolve, reject) => {
			calls.push({ query, signal, resolve, reject: () => reject(new Error('down')) });
		});
	return { calls, search };
};
const answer = (call: Call | undefined, items: AddPanelItem[], total = items.length) =>
	act(async () => call?.resolve({ items, total }));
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
	expect(screen.getByText('2 people chosen')).toBeTruthy();
	expect(screen.getByRole('button', { name: 'Add 2 people' })).toBeTruthy();
	fireEvent.click(screen.getByRole('button', { name: /^Remove Person 0,/ }));
	expect(screen.getByRole('button', { name: 'Add 1 person' })).toBeTruthy();
	expect(row('Person 0').getAttribute('aria-pressed')).toBe('false');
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
	const more = screen.getByRole('button', { name: '+27 Show my choices' });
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
	fireEvent.click(screen.getByRole('button', { name: '+27 Show my choices' }));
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
	// The list shows the refused one now; the one that went in is on the list, not chosen any more.
	expect(row('Person 2').getAttribute('aria-pressed')).toBe('true');
	expect(screen.queryByRole('button', { name: 'Person 0' })).toBeNull();
	fireEvent.click(screen.getByRole('button', { name: 'Back to the list' }));
	// The ones that went in are there now, so no longer something to choose.
	expect(row('Person 0, already there')).toHaveProperty('disabled', true);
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

test('Cancel with nothing chosen closes at once, and nothing survives the next opening', async () => {
	const onOpenChange = vi.fn<(open: boolean) => void>();
	await open({ onOpenChange });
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
		expect(screen.getByRole('button', { name: '+2 Show my choices' }).textContent).toBe('+2');
	} finally {
		vi.unstubAllGlobals();
	}
});

const warn = (name: string) => screen.findByRole('alertdialog', { name });
const refusing = (ids: string[]) =>
	vi.fn<(batch: AddPanelItem[]) => Promise<AddPanelResult>>(async (batch) => ({
		refused: batch.filter((item) => ids.includes(item.id)).map((item) => ({ id: item.id, reason: 'Already invited' })),
	}));

test('3: a failure after some batches says how many went in', async () => {
	let calls = 0;
	const onSave = vi.fn<(batch: AddPanelItem[]) => Promise<undefined>>(async () => {
		calls += 1;
		if (calls === 2) {
			throw new Error('down');
		}
		return undefined;
	});
	const onSaved = vi.fn<(added: number) => void>();
	await open({ items: people(6), limit: 2, onSave, onSaved });
	fireEvent.click(screen.getByRole('button', { name: 'Choose all' }));
	fireEvent.click(screen.getByRole('button', { name: 'Add 5 people' }));
	fireEvent.click(within(await confirm()).getByRole('button', { name: 'Confirm 5 people' }));
	expect((await screen.findByRole('alert')).textContent).toBe('Only 2 saved.');
	expect(onSaved).toHaveBeenCalledWith(2);
});

test('5: the focus never falls to the page: after « Choose all », « Back to the list » and a chip that takes « +N » with it', async () => {
	await open({ items: people(30), total: 30 });
	fireEvent.click(screen.getByRole('button', { name: 'Choose all' }));
	expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Add 29 people' }));
	fireEvent.click(screen.getByRole('button', { name: '+27 Show my choices' }));
	fireEvent.click(screen.getByRole('button', { name: 'Back to the list' }));
	expect(document.activeElement).toBe(row('Person 0'));
	fireEvent.click(screen.getByRole('button', { name: 'Remove all' }));
	for (const name of ['Person 0', 'Person 2', 'Person 3', 'Person 4']) {
		fireEvent.click(row(name));
	}
	// Four choices: two chips and « +2 ». Taking one back leaves three chips and no « +N ».
	const chip = screen.getByRole('button', { name: /^Remove Person 0,/ });
	chip.focus();
	fireEvent.click(chip);
	const active = document.activeElement;
	expect(active?.tagName).toBe('BUTTON');
	expect(active?.getAttribute('aria-label')).toMatch(/^Remove Person/);
});

test('6: the note of a partly refused save lives in a status region that is always there', async () => {
	await open({ onSave: refusing(['p2']) });
	const region = document.querySelector('[data-slot="add-panel-refused"]');
	expect(region?.getAttribute('role')).toBe('status');
	expect(region?.textContent).toBe('');
	fireEvent.click(row('Person 0'));
	fireEvent.click(row('Person 2'));
	fireEvent.click(screen.getByRole('button', { name: 'Add 2 people' }));
	fireEvent.click(within(await confirm()).getByRole('button', { name: 'Confirm 2 people' }));
	await vi.waitFor(() => expect(region?.textContent).toContain('1 added, 1 refused'));
	expect(document.querySelector('[data-slot="add-panel-refused"]')).toBe(region);
});

test('16: the refused count follows the choices: taking the refused ones back updates then removes the note', async () => {
	await open({ onSave: refusing(['p2', 'p3']) });
	for (const name of ['Person 0', 'Person 2', 'Person 3']) {
		fireEvent.click(row(name));
	}
	fireEvent.click(screen.getByRole('button', { name: 'Add 3 people' }));
	fireEvent.click(within(await confirm()).getByRole('button', { name: 'Confirm 3 people' }));
	await screen.findByText('1 added, 2 refused');
	fireEvent.click(screen.getByRole('button', { name: /^Remove Person 2,/ }));
	expect(screen.getByText('1 added, 1 refused')).toBeTruthy();
	fireEvent.click(screen.getByRole('button', { name: /^Remove Person 3,/ }));
	expect(screen.queryByText(/refused/)).toBeNull();
});

test('leaving with choices asks first, for Cancel, Escape and the cross; Stay keeps everything, Leave closes', async () => {
	const onOpenChange = vi.fn<(open: boolean) => void>();
	await open({ onOpenChange });
	fireEvent.click(row('Person 0'));
	fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
	let alert = await warn('Leave without adding?');
	expect(within(alert).getByText('1 person will not be added.')).toBeTruthy();
	expect(onOpenChange).not.toHaveBeenCalledWith(false);
	fireEvent.click(within(alert).getByRole('button', { name: 'Stay' }));
	await vi.waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
	expect(screen.getByRole('button', { name: 'Add 1 person' })).toBeTruthy();
	fireEvent.click(screen.getByRole('button', { name: 'Close' }));
	alert = await warn('Leave without adding?');
	fireEvent.keyDown(alert, { key: 'Escape' });
	await vi.waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
	expect(onOpenChange).not.toHaveBeenCalledWith(false);
	fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
	alert = await warn('Leave without adding?');
	fireEvent.click(within(alert).getByRole('button', { name: 'Leave' }));
	await vi.waitFor(() => expect(onOpenChange).toHaveBeenLastCalledWith(false));
});

test('leaving: no question with nothing chosen, and none after a save that took everything', async () => {
	const onOpenChange = vi.fn<(open: boolean) => void>();
	await open({ onOpenChange });
	fireEvent.click(screen.getByRole('button', { name: 'Close' }));
	expect(screen.queryByRole('alertdialog')).toBeNull();
	expect(onOpenChange).toHaveBeenLastCalledWith(false);
});

test('13: « Remove all » on a touch screen does not put the focus in the search box (no keyboard)', async () => {
	vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: () => {}, removeEventListener: () => {} }));
	try {
		await open({ items: people(30), total: 30 });
		fireEvent.click(screen.getByRole('button', { name: 'Choose all' }));
		fireEvent.click(screen.getByRole('button', { name: 'Remove all' }));
		expect(document.activeElement?.tagName).not.toBe('INPUT');
		expect(screen.getByRole('dialog').contains(document.activeElement)).toBe(true);
	} finally {
		vi.unstubAllGlobals();
	}
});

test('the footer button is off with no choice; the box is searched once the typing has paused, an empty box at once', async () => {
	const base = serverOf(people(5));
	const search = vi.fn<AddPanelSearchFn>(base);
	await open({ search, debounce: 40 });
	expect(search).toHaveBeenCalledTimes(1);
	expect(search.mock.calls[0]?.[0]).toBe('');
	expect(screen.getByRole('button', { name: 'Add' })).toHaveProperty('disabled', true);
	type('a');
	type('an');
	expect(search).toHaveBeenCalledTimes(1);
	await vi.waitFor(() => expect(search).toHaveBeenCalledTimes(2));
	expect(search.mock.calls[1]?.[0]).toBe('an');
	fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
	expect(search).toHaveBeenCalledTimes(3);
	expect(search.mock.calls[2]?.[0]).toBe('');
});

test('choices are kept when the search changes, even when the new results do not hold them', async () => {
	await open({ items: people(5) });
	fireEvent.click(row('Person 3'));
	type('zzz');
	await screen.findByText('No one found', { exact: false });
	expect(screen.queryByRole('button', { name: 'Person 3' })).toBeNull();
	expect(screen.getByRole('button', { name: /^Remove Person 3,/ })).toBeTruthy();
	expect(screen.getByRole('button', { name: 'Add 1 person' })).toBeTruthy();
});

test('states: loading shows skeleton rows, an error comes with its retry that works, empty says so', async () => {
	const { calls, search } = controlled();
	render(<Host search={search} />);
	fireEvent.click(screen.getByRole('button', { name: 'Open' }));
	await screen.findByRole('dialog');
	expect(screen.queryByRole('button', { name: 'Person 0' })).toBeNull();
	expect(screen.getByText('Loading')).toBeTruthy();
	await act(async () => calls[0]?.reject());
	expect((await screen.findByRole('alert')).textContent).toContain('Search failed');
	fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
	expect(screen.getByText('Loading')).toBeTruthy();
	expect(calls).toHaveLength(2);
	await answer(calls[1], people(3));
	expect(screen.getByRole('button', { name: 'Person 0' })).toBeTruthy();
	expect(screen.queryByRole('alert')).toBeNull();
});

test('empty server: « nobody to add »; a search that finds nothing: « no one found », with no caption above it', async () => {
	await open({ items: [] });
	expect(screen.getByText('Nobody to add')).toBeTruthy();
	type('zzz');
	await screen.findByText(/No one found/);
	expect(screen.queryByText('Nobody to add')).toBeNull();
	expect(screen.queryByText('0 found')).toBeNull();
});

test('1: after a partly refused save the list shows the refused choices with their reason, and the way back', async () => {
	await open({ items: people(40), onSave: refusing(['p30']) });
	fireEvent.click(row('Person 0'));
	fireEvent.click(row('Person 30'));
	fireEvent.click(screen.getByRole('button', { name: 'Add 2 people' }));
	fireEvent.click(within(await confirm()).getByRole('button', { name: 'Confirm 2 people' }));
	await vi.waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
	expect(screen.getByText('Already invited')).toBeTruthy();
	expect(screen.getByText('My choices')).toBeTruthy();
	expect(screen.queryByRole('button', { name: 'Person 5' })).toBeNull();
	fireEvent.click(screen.getByRole('button', { name: 'Back to the list' }));
	expect(screen.getByRole('button', { name: 'Person 5' })).toBeTruthy();
});

test('2: while the answer is for another query than the box, the list is pending and « Choose all » cannot act', async () => {
	const { calls, search } = controlled();
	render(<Host search={search} />);
	fireEvent.click(screen.getByRole('button', { name: 'Open' }));
	await screen.findByRole('dialog');
	await answer(calls[0], people(5));
	expect(screen.getByRole('button', { name: 'Choose all' })).toHaveProperty('disabled', false);
	type('zoe');
	await vi.waitFor(() => expect(calls).toHaveLength(2));
	expect(screen.getByRole('button', { name: 'Choose all', hidden: true })).toHaveProperty('disabled', true);
	const list = screen.getByRole('button', { name: 'Person 0', hidden: true }).closest('[aria-busy]');
	expect(list?.hasAttribute('inert')).toBe(true);
	await answer(calls[1], [{ id: 'z', name: 'Zoe Other' }]);
	expect(screen.getByRole('button', { name: 'Zoe Other' })).toBeTruthy();
	expect(screen.getByText('1 found').closest('[aria-busy]')).toBeNull();
});

test('2: an answer that comes late, after a newer search started, is never shown (the old one is aborted)', async () => {
	const { calls, search } = controlled();
	render(<Host search={search} />);
	fireEvent.click(screen.getByRole('button', { name: 'Open' }));
	await screen.findByRole('dialog');
	await answer(calls[0], people(5));
	type('a');
	await vi.waitFor(() => expect(calls).toHaveLength(2));
	type('ab');
	await vi.waitFor(() => expect(calls).toHaveLength(3));
	expect(calls[1]?.signal.aborted).toBe(true);
	await answer(calls[2], [{ id: 'ab', name: 'Abel' }]);
	await answer(calls[1], [
		{ id: 'a', name: 'Anna' },
		{ id: 'a2', name: 'Alan' },
	]);
	expect(screen.getByRole('button', { name: 'Abel' })).toBeTruthy();
	expect(screen.queryByRole('button', { name: 'Anna' })).toBeNull();
});

test('2: while the answer is late and there is nothing to dim, the skeleton shows and its text can be read', async () => {
	const { calls, search } = controlled();
	render(<Host search={search} />);
	fireEvent.click(screen.getByRole('button', { name: 'Open' }));
	await screen.findByRole('dialog');
	await answer(calls[0], []);
	expect(screen.getByText('Nobody to add')).toBeTruthy();
	type('a');
	await vi.waitFor(() => expect(calls).toHaveLength(2));
	expect(screen.queryByText('Nobody to add')).toBeNull();
	expect(screen.getByText('Loading').closest('[inert]')).toBeNull();
});

test('B: a failed search shows its error with the retry, even while the box has moved on', async () => {
	const { calls, search } = controlled();
	render(<Host search={search} />);
	fireEvent.click(screen.getByRole('button', { name: 'Open' }));
	await screen.findByRole('dialog');
	await answer(calls[0], people(5));
	type('zoe');
	await vi.waitFor(() => expect(calls).toHaveLength(2));
	await act(async () => calls[1]?.reject());
	expect((await screen.findByRole('alert')).textContent).toContain('Search failed');
	expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy();
	type('zoe2');
	expect(screen.getByRole('alert')).toBeTruthy();
	expect(screen.getByRole('alert').closest('[inert]')).toBeNull();
});

test('A: closing clears the panel: a quick reopening starts clean, with the empty box answered and nothing dimmed', async () => {
	const search = vi.fn<AddPanelSearchFn>(serverOf(people(5)));
	const { opener } = await open({ search });
	type('person 3');
	await screen.findByRole('button', { name: 'Person 3' });
	fireEvent.click(screen.getByRole('button', { name: 'Close' }));
	await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
	fireEvent.click(opener);
	await screen.findByRole('dialog');
	await vi.waitFor(() => expect(screen.queryByText('Loading')).toBeNull());
	expect(box()).toHaveProperty('value', '');
	expect(screen.getByRole('button', { name: 'Person 0' }).closest('[aria-busy]')).toBeNull();
	expect(screen.getByRole('button', { name: 'Choose all' })).toHaveProperty('disabled', false);
	expect(search.mock.calls.at(-1)?.[0]).toBe('');
});

test('4: « Clear the search » in the no-result state empties the box, searches again and puts the focus back in it', async () => {
	const search = vi.fn<AddPanelSearchFn>(serverOf(people(5)));
	await open({ search });
	type('zzz');
	fireEvent.click(await screen.findByRole('button', { name: 'Clear the search' }));
	expect(search.mock.calls.at(-1)?.[0]).toBe('');
	expect(box()).toHaveProperty('value', '');
	expect(document.activeElement).toBe(box());
});

test('7: the matched text of the answer is highlighted, ignoring case and accents, and the app can replace the highlight', async () => {
	const items = [{ id: 'a', name: 'Élodie Mia', detail: 'elodie@example.com' }];
	await open({ items });
	expect(document.querySelector('mark')).toBeNull();
	type('ELO');
	await vi.waitFor(() => expect(document.querySelectorAll('mark')).toHaveLength(2));
	expect([...document.querySelectorAll('mark')].map((mark) => mark.textContent)).toEqual(['Élo', 'elo']);
	cleanup();
	await open({ items, highlight: (text, query) => `${text}|${query}` });
	type('ELO');
	await screen.findByText('Élodie Mia|ELO');
	expect(document.querySelector('mark')).toBeNull();
});

test('G: someone found already there is never a choice, whatever search brings them back; one source for the list, the number and the save', async () => {
	const onSave = vi.fn<(batch: AddPanelItem[]) => Promise<undefined>>(async () => undefined);
	const all = people(8);
	// The server says Person 0 is there only when asked for « person 0 »: the other answers still hold him as free.
	const search: AddPanelSearchFn = async (query) => {
		const found = all.filter((item) => `${item.name}`.toLowerCase().includes(query.trim().toLowerCase()));
		return {
			items: found.map((item) => (query === 'person 0' && item.id === 'p0' ? { ...item, present: true } : item)),
			total: found.length,
		};
	};
	await open({ search, onSave });
	for (const name of ['Person 0', 'Person 2', 'Person 3']) {
		fireEvent.click(row(name));
	}
	expect(screen.getByRole('button', { name: 'Add 3 people' })).toBeTruthy();
	type('person 0');
	await vi.waitFor(() => expect(screen.getByRole('button', { name: 'Add 2 people' })).toBeTruthy());
	fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
	await screen.findByRole('button', { name: 'Person 5' });
	// Back to the full answer, where he is free again: still not a choice.
	expect(screen.getByRole('button', { name: 'Person 0, already there' })).toHaveProperty('disabled', true);
	expect(screen.getByRole('button', { name: 'Add 2 people' })).toBeTruthy();
	fireEvent.click(screen.getByRole('button', { name: 'Choose all' }));
	expect(screen.getByRole('button', { name: 'Add 6 people' })).toBeTruthy();
	fireEvent.click(screen.getByRole('button', { name: /Show my choices/ }));
	expect(screen.queryByRole('button', { name: /^Person 0/ })).toBeNull();
	expect(screen.getAllByRole('button', { name: /^Person \d$/ })).toHaveLength(6);
	fireEvent.click(screen.getByRole('button', { name: 'Add 6 people' }));
	fireEvent.click(within(await confirm()).getByRole('button', { name: 'Confirm 6 people' }));
	await vi.waitFor(() => expect(onSave).toHaveBeenCalledOnce());
	expect(onSave.mock.calls[0]?.[0]?.map((item) => item.id)).not.toContain('p0');
});

test('what a save added is marked as there at once, and the list is refreshed quietly', async () => {
	const search = vi.fn<AddPanelSearchFn>(serverOf(people(5)));
	await open({ search, onSave: refusing(['p3']) });
	fireEvent.click(row('Person 0'));
	fireEvent.click(row('Person 3'));
	fireEvent.click(screen.getByRole('button', { name: 'Add 2 people' }));
	fireEvent.click(within(await confirm()).getByRole('button', { name: 'Confirm 2 people' }));
	await vi.waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
	fireEvent.click(screen.getByRole('button', { name: 'Back to the list' }));
	expect(screen.getByRole('button', { name: 'Person 0, already there' })).toHaveProperty('disabled', true);
	await vi.waitFor(() => expect(search.mock.calls.length).toBeGreaterThan(1));
});

test('D: the number goes back to 0 when the person leaves, after a save, and when the app closes the panel', async () => {
	const onChoicesChange = vi.fn<(count: number) => void>();
	await open({ onChoicesChange });
	fireEvent.click(row('Person 0'));
	fireEvent.click(row('Person 2'));
	fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
	fireEvent.click(within(await warn('Leave without adding?')).getByRole('button', { name: 'Leave' }));
	await vi.waitFor(() => expect(onChoicesChange.mock.calls.at(-1)?.[0]).toBe(0));
	expect(onChoicesChange.mock.calls.map(([count]) => count)).toEqual([1, 2, 0]);
	cleanup();
	const saved = vi.fn<(count: number) => void>();
	await open({ onChoicesChange: saved });
	fireEvent.click(row('Person 0'));
	fireEvent.click(screen.getByRole('button', { name: 'Add 1 person' }));
	fireEvent.click(within(await confirm()).getByRole('button', { name: 'Confirm 1 person' }));
	await vi.waitFor(() => expect(saved.mock.calls.at(-1)?.[0]).toBe(0));
});

test('the application can know that choices exist, to guard its own navigation', async () => {
	const onChoicesChange = vi.fn<(count: number) => void>();
	await open({ onChoicesChange });
	fireEvent.click(row('Person 0'));
	fireEvent.click(row('Person 2'));
	fireEvent.click(screen.getByRole('button', { name: /^Remove Person 0,/ }));
	fireEvent.click(screen.getByRole('button', { name: /^Remove Person 2,/ }));
	expect(onChoicesChange.mock.calls.map(([count]) => count)).toEqual([1, 2, 1, 0]);
});

test('F: removing the last chip with the keyboard puts the focus in the search box, not on the drawer', async () => {
	await open();
	fireEvent.click(row('Person 0'));
	const chip = screen.getByRole('button', { name: /^Remove Person 0,/ });
	chip.focus();
	fireEvent.click(chip);
	expect(document.activeElement).toBe(box());
});

test('minor: « Back to the list » while the cleared search is not answered puts the focus in the box, not on an inert row', async () => {
	const { calls, search } = controlled();
	render(<Host search={search} />);
	fireEvent.click(screen.getByRole('button', { name: 'Open' }));
	await screen.findByRole('dialog');
	await answer(calls[0], people(30));
	type('person');
	await vi.waitFor(() => expect(calls).toHaveLength(2));
	await answer(calls[1], people(30));
	fireEvent.click(screen.getByRole('button', { name: 'Choose all' }));
	fireEvent.click(screen.getByRole('button', { name: '+27 Show my choices' }));
	await vi.waitFor(() => expect(calls).toHaveLength(3));
	fireEvent.click(screen.getByRole('button', { name: 'Back to the list' }));
	expect(document.activeElement).toBe(box());
});

test('minor: asked to leave, the focus is on « Stay » and « Leave » is the quiet button', async () => {
	await open();
	fireEvent.click(row('Person 0'));
	fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
	const alert = await warn('Leave without adding?');
	await vi.waitFor(() => expect(document.activeElement).toBe(within(alert).getByRole('button', { name: 'Stay' })));
	expect(within(alert).getByRole('button', { name: 'Leave' }).className).not.toBe(
		within(alert).getByRole('button', { name: 'Stay' }).className,
	);
});

test('18: no caption above « no one found »', async () => {
	await open({ items: [] });
	type('zzz');
	await screen.findByText(/No one found/);
	expect(screen.queryByText('0 found')).toBeNull();
});

test('12: closed by the app during a save and opened again: the new opening is clean and the old save does not close it', async () => {
	let finish: () => void = () => {};
	const onSave = vi.fn<(batch: AddPanelItem[]) => Promise<undefined>>(
		() => new Promise((resolve) => (finish = () => resolve(undefined))),
	);
	const onOpenChange = vi.fn<(open: boolean) => void>();
	const Twice = () => {
		const [shown, setShown] = useState(true);
		return (
			<>
				<button type="button" onClick={() => setShown((so) => !so)}>
					Toggle
				</button>
				<AddPanel
					open={shown}
					onOpenChange={(next) => {
						setShown(next);
						onOpenChange(next);
					}}
					search={serverOf(people(5))}
					debounce={0}
					onSave={onSave}
				>
					<Words />
				</AddPanel>
			</>
		);
	};
	render(<Twice />);
	await screen.findByRole('dialog');
	await screen.findByRole('button', { name: 'Person 0' });
	fireEvent.click(row('Person 0'));
	fireEvent.click(screen.getByRole('button', { name: 'Add 1 person' }));
	fireEvent.click(within(await confirm()).getByRole('button', { name: 'Confirm 1 person' }));
	await vi.waitFor(() => expect(onSave).toHaveBeenCalled());
	fireEvent.click(screen.getByRole('button', { name: 'Toggle', hidden: true }));
	fireEvent.click(screen.getByRole('button', { name: 'Toggle', hidden: true }));
	await screen.findByRole('dialog');
	expect(screen.getByRole('button', { name: 'Add' })).toHaveProperty('disabled', true);
	await act(async () => finish());
	expect(onOpenChange).not.toHaveBeenCalledWith(false);
	expect(screen.getByRole('dialog')).toBeTruthy();
});

test('R1: typing and erasing during the first load still ends with the list: a search is on its way for the box', async () => {
	const { calls, search } = controlled();
	render(<Host search={search} />);
	fireEvent.click(screen.getByRole('button', { name: 'Open' }));
	await screen.findByRole('dialog');
	type('m');
	type('');
	await vi.waitFor(() => expect(calls.some((call) => !call.signal.aborted && call.query === '')).toBe(true));
	await answer(
		calls.findLast((call) => !call.signal.aborted),
		people(5),
	);
	expect(screen.getByRole('button', { name: 'Person 0' })).toBeTruthy();
	expect(screen.queryByText('Loading')).toBeNull();
});

test('R1: a space typed during the first load does not leave the skeleton for ever', async () => {
	const { calls, search } = controlled();
	render(<Host search={search} />);
	fireEvent.click(screen.getByRole('button', { name: 'Open' }));
	await screen.findByRole('dialog');
	type(' ');
	await vi.waitFor(() => expect(calls.some((call) => !call.signal.aborted)).toBe(true));
	await answer(
		calls.findLast((call) => !call.signal.aborted),
		people(5),
	);
	expect(screen.getByRole('button', { name: 'Person 0' })).toBeTruthy();
});

test('R2: a partly refused save while a search is on its way does not leave the list dimmed for ever', async () => {
	const { calls, search } = controlled();
	render(<Host search={search} onSave={refusing(['p2'])} />);
	fireEvent.click(screen.getByRole('button', { name: 'Open' }));
	await screen.findByRole('dialog');
	await answer(calls[0], people(5));
	fireEvent.click(row('Person 0'));
	fireEvent.click(row('Person 2'));
	type('mia');
	await vi.waitFor(() => expect(calls).toHaveLength(2));
	fireEvent.click(screen.getByRole('button', { name: 'Add 2 people', hidden: true }));
	fireEvent.click(within(await confirm()).getByRole('button', { name: 'Confirm 2 people' }));
	await vi.waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
	const live = calls.filter((call) => !call.signal.aborted);
	expect(live.some((call) => call.query === 'mia')).toBe(true);
	await answer(
		live.findLast((call) => call.query === 'mia'),
		[{ id: 'm', name: 'Mia' }],
	);
	expect(document.querySelector('[aria-busy]')).toBeNull();
});

/** Watches the text of the windows while they leave: jsdom has no animations, so one that takes 60 ms is faked, as in a browser. */
const leaving = async (run: () => Promise<void>) => {
	const seen: string[] = [];
	Object.defineProperty(Element.prototype, 'getAnimations', {
		configurable: true,
		value: () => [{ finished: new Promise((done) => setTimeout(done, 60)) }],
	});
	const watch = new MutationObserver(() => {
		for (const window of screen.queryAllByRole('alertdialog', { hidden: true })) {
			if (/\b0 (people|person)|Confirm 0/.test(window.textContent ?? '')) {
				seen.push(window.textContent ?? '');
			}
		}
	});
	watch.observe(document.body, { subtree: true, childList: true, characterData: true });
	await run();
	await new Promise((done) => setTimeout(done, 150));
	watch.disconnect();
	Reflect.deleteProperty(Element.prototype, 'getAnimations');
	return seen;
};

test('R3: the windows keep their last number while they leave, after « Leave »: « 0 » is never shown', async () => {
	await open();
	fireEvent.click(row('Person 0'));
	fireEvent.click(row('Person 2'));
	const seen = await leaving(async () => {
		fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
		fireEvent.click(within(await warn('Leave without adding?')).getByRole('button', { name: 'Leave' }));
	});
	expect(seen).toEqual([]);
});

test('R3: the same after a full save: the confirmation never says « 0 » while it leaves', async () => {
	await open();
	fireEvent.click(row('Person 0'));
	fireEvent.click(row('Person 2'));
	fireEvent.click(screen.getByRole('button', { name: 'Add 2 people' }));
	const seen = await leaving(async () => {
		fireEvent.click(within(await confirm()).getByRole('button', { name: 'Confirm 2 people' }));
		await vi.waitFor(() => expect(screen.queryByRole('dialog', { hidden: true })).toBeNull());
	});
	expect(seen).toEqual([]);
});

test('R3: the same when the app closes the panel one task later, as with its state in the URL', async () => {
	await open({ closeLater: true });
	fireEvent.click(row('Person 0'));
	fireEvent.click(row('Person 2'));
	fireEvent.click(screen.getByRole('button', { name: 'Add 2 people' }));
	const seen = await leaving(async () => {
		fireEvent.click(within(await confirm()).getByRole('button', { name: 'Confirm 2 people' }));
		await vi.waitFor(() => expect(screen.queryByRole('dialog', { hidden: true })).toBeNull());
	});
	expect(seen).toEqual([]);
});

test('after a full save with the panel kept open, the people added are not choices once the window is gone, and the app hears 0 once', async () => {
	const onChoicesChange = vi.fn<(count: number) => void>();
	await open({ stayOpen: true, onChoicesChange });
	fireEvent.click(row('Person 0'));
	fireEvent.click(screen.getByRole('button', { name: 'Add 1 person' }));
	const seen = await leaving(async () => {
		fireEvent.click(within(await confirm()).getByRole('button', { name: 'Confirm 1 person' }));
		await vi.waitFor(() => expect(screen.queryByRole('alertdialog', { hidden: true })).toBeNull());
	});
	expect(seen).toEqual([]);
	await vi.waitFor(() => expect(screen.getByRole('button', { name: 'Add' })).toHaveProperty('disabled', true));
	expect(screen.queryByRole('button', { name: /^Remove Person 0,/ })).toBeNull();
	expect(onChoicesChange.mock.calls.map(([count]) => count)).toEqual([1, 0]);
});

test('R3: the app still hears 0 at once when the panel closes', async () => {
	const onChoicesChange = vi.fn<(count: number) => void>();
	await open({ onChoicesChange });
	fireEvent.click(row('Person 0'));
	fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
	fireEvent.click(within(await warn('Leave without adding?')).getByRole('button', { name: 'Leave' }));
	await vi.waitFor(() => expect(onChoicesChange.mock.calls.map(([count]) => count)).toEqual([1, 0]));
});

test('R4: « Try again » with the keyboard puts the focus in the search box, not on the drawer', async () => {
	const { calls, search } = controlled();
	render(<Host search={search} />);
	fireEvent.click(screen.getByRole('button', { name: 'Open' }));
	await screen.findByRole('dialog');
	await act(async () => calls[0]?.reject());
	const retry = await screen.findByRole('button', { name: 'Try again' });
	retry.focus();
	fireEvent.click(retry);
	expect(document.activeElement).toBe(box());
});

test('R6: « Clear the search » is a bordered button, like « Try again », not a link', async () => {
	await open({ items: [] });
	type('zzz');
	const clear = await screen.findByRole('button', { name: 'Clear the search' });
	expect(clear.className).toContain('bg-background');
	expect(clear.className).not.toContain('underline');
});

test('R5: the library says it needs React 19.2 (useEffectEvent)', async () => {
	const { readFileSync } = await import('node:fs');
	const pkg: { peerDependencies: Record<string, string> } = JSON.parse(
		readFileSync(`${process.cwd()}/package.json`, 'utf8'),
	);
	expect(pkg.peerDependencies.react).toBe('>=19.2');
	expect(pkg.peerDependencies['react-dom']).toBe('>=19.2');
});

test('S1: onSaved runs first, then the refresh, and a cache that onSaved invalidates sends a real request', async () => {
	const order: string[] = [];
	const cache = new Map<string, Promise<AddPanelSearchResult>>();
	let requests = 0;
	const search: AddPanelSearchFn = (query) => {
		order.push(`search:${query}`);
		let hit = cache.get(query);
		if (!hit) {
			requests += 1;
			hit = serverOf(people(5))(query, { signal: new AbortController().signal });
			cache.set(query, hit);
		}
		return hit;
	};
	await open({
		search,
		onSave: refusing(['p2']),
		onSaved: () => {
			order.push('saved');
			cache.clear();
		},
	});
	const before = requests;
	fireEvent.click(row('Person 0'));
	fireEvent.click(row('Person 2'));
	fireEvent.click(screen.getByRole('button', { name: 'Add 2 people' }));
	fireEvent.click(within(await confirm()).getByRole('button', { name: 'Confirm 2 people' }));
	await vi.waitFor(() => expect(requests).toBe(before + 1));
	expect(order.slice(order.indexOf('saved'))).toEqual(['saved', 'search:']);
});

test('after a full save the people just added are never choices, even when the app keeps the panel open', async () => {
	await open({ stayOpen: true });
	fireEvent.click(row('Person 0'));
	fireEvent.click(screen.getByRole('button', { name: 'Add 1 person' }));
	fireEvent.click(within(await confirm()).getByRole('button', { name: 'Confirm 1 person' }));
	await vi.waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
	await vi.waitFor(() => expect(screen.getByRole('button', { name: 'Add' })).toHaveProperty('disabled', true));
	expect(screen.queryByRole('button', { name: /^Remove Person 0,/ })).toBeNull();
	expect(screen.queryByRole('button', { name: 'Add 1 person' })).toBeNull();
});

test('a second press of « Confirm » while the window leaves saves nothing more: onSave and onSaved run once', async () => {
	const onSave = vi.fn<(batch: AddPanelItem[]) => Promise<undefined>>(async () => undefined);
	const onSaved = vi.fn<(added: number) => void>();
	await open({ onSave, onSaved, closeLater: true });
	fireEvent.click(row('Person 0'));
	fireEvent.click(row('Person 2'));
	fireEvent.click(screen.getByRole('button', { name: 'Add 2 people' }));
	await leaving(async () => {
		const window = await confirm();
		const again = within(window).getByRole('button', { name: 'Confirm 2 people' });
		fireEvent.click(again);
		fireEvent.click(again);
		await vi.waitFor(() => expect(onSave).toHaveBeenCalled());
		await vi.waitFor(() => expect(onSaved).toHaveBeenCalled());
		// The window is still leaving (60 ms): the same button is pressed again, three more times.
		fireEvent.click(again);
		fireEvent.keyDown(again, { key: 'Enter' });
		fireEvent.click(again);
	});
	expect(onSave).toHaveBeenCalledTimes(1);
	expect(onSaved).toHaveBeenCalledTimes(1);
});

test('Escape while the window leaves after a full save asks nothing, even when the app keeps the panel open', async () => {
	const onSaved = vi.fn<(added: number) => void>();
	await open({ stayOpen: true, onSaved });
	fireEvent.click(row('Person 0'));
	fireEvent.click(screen.getByRole('button', { name: 'Add 1 person' }));
	await leaving(async () => {
		fireEvent.click(within(await confirm()).getByRole('button', { name: 'Confirm 1 person' }));
		await vi.waitFor(() => expect(onSaved).toHaveBeenCalled());
		fireEvent.keyDown(screen.getByRole('dialog', { hidden: true }), { key: 'Escape' });
		fireEvent.click(screen.getByRole('button', { name: 'Cancel', hidden: true }));
		expect(screen.queryByRole('alertdialog', { name: 'Leave without adding?', hidden: true })).toBeNull();
	});
});

test('a double press on « Add 2 people » and on « Leave » does each thing once', async () => {
	const onSave = vi.fn<(batch: AddPanelItem[]) => Promise<undefined>>(async () => undefined);
	const onOpenChange = vi.fn<(open: boolean) => void>();
	await open({ onSave, onOpenChange });
	fireEvent.click(row('Person 0'));
	fireEvent.click(row('Person 2'));
	const add = screen.getByRole('button', { name: 'Add 2 people' });
	fireEvent.click(add);
	fireEvent.click(add);
	expect(screen.getAllByRole('alertdialog')).toHaveLength(1);
	fireEvent.click(within(await confirm()).getByRole('button', { name: 'Back' }));
	fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
	const leave = within(await warn('Leave without adding?')).getByRole('button', { name: 'Leave' });
	fireEvent.click(leave);
	fireEvent.click(leave);
	await vi.waitFor(() => expect(onOpenChange.mock.calls.filter(([next]) => !next)).toHaveLength(1));
	expect(onSave).not.toHaveBeenCalled();
});

test('the second click of a double click chooses nothing, on another row or on the same one; the keyboard and fast separate choices are untouched', async () => {
	await open({ items: people(8) });
	// A first choice moves the list; the second click of the double click lands on the neighbour.
	fireEvent.click(row('Person 0'), { detail: 1 });
	fireEvent.click(row('Person 2'), { detail: 2 });
	expect(screen.getByRole('button', { name: 'Add 1 person' })).toBeTruthy();
	expect(row('Person 2').getAttribute('aria-pressed')).toBe('false');
	// The same row again (the list moved under the pointer) does not take the choice back.
	fireEvent.click(row('Person 0'), { detail: 2 });
	expect(row('Person 0').getAttribute('aria-pressed')).toBe('true');
	// Keyboard (detail 0) and two separate fast clicks (detail 1 each) on two rows both choose.
	fireEvent.click(row('Person 4'), { detail: 0 });
	fireEvent.click(row('Person 5'), { detail: 0 });
	fireEvent.click(row('Person 6'), { detail: 1 });
	fireEvent.click(row('Person 7'), { detail: 1 });
	expect(screen.getByRole('button', { name: 'Add 5 people' })).toBeTruthy();
});

test('a refused row keeps its second line and the reason comes under it', async () => {
	await open({ items: people(5), onSave: refusing(['p2']) });
	fireEvent.click(row('Person 0'));
	fireEvent.click(row('Person 2'));
	fireEvent.click(screen.getByRole('button', { name: 'Add 2 people' }));
	fireEvent.click(within(await confirm()).getByRole('button', { name: 'Confirm 2 people' }));
	await vi.waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
	const refused = row('Person 2');
	expect(within(refused).getByText('person2@example.com')).toBeTruthy();
	const reason = within(refused).getByText('Already invited');
	expect(reason.className).not.toContain('truncate');
	expect(refused.textContent?.indexOf('person2@example.com')).toBeLessThan(
		refused.textContent?.indexOf('Already invited') ?? 0,
	);
});

test('same names: chosen from two searches, the chips also show the detail; the accessible name always holds it; others are unchanged', async () => {
	const twins: AddPanelItem[] = [
		{ id: 'a1', name: 'Amelie Lefebvre', detail: 'amelie.one@example.com' },
		{ id: 'a2', name: 'Amelie Lefebvre', detail: 'amelie.two@example.com' },
		{ id: 'a3', name: 'Amelie Lefebvre', detail: 'amelie.three@example.com' },
		{ id: 'h1', name: 'Hugo Simon', detail: 'hugo@example.com' },
	];
	await open({ items: twins });
	fireEvent.click(row('Hugo Simon'));
	type('one');
	await screen.findByRole('button', { name: 'Amelie Lefebvre' });
	fireEvent.click(row('Amelie Lefebvre'));
	// One Amelie alone: her chip shows the name only, but its name for a screen reader holds the e-mail.
	let chips = screen.getAllByRole('button', { name: /^Remove / });
	expect(chips.map((chip) => chip.textContent)).toEqual(['Hugo Simon', 'Amelie Lefebvre']);
	expect(chips.map((chip) => chip.getAttribute('aria-label'))).toEqual([
		'Remove Hugo Simon, hugo@example.com',
		'Remove Amelie Lefebvre, amelie.one@example.com',
	]);
	type('two');
	await vi.waitFor(() => expect(row('Amelie Lefebvre').textContent).toContain('amelie.two'));
	fireEvent.click(row('Amelie Lefebvre'));
	chips = screen.getAllByRole('button', { name: /^Remove / });
	// The detail takes the place of the name: it is what tells them apart on the screen.
	expect(chips.map((chip) => chip.textContent)).toEqual([
		'Hugo Simon',
		'amelie.one@example.com',
		'amelie.two@example.com',
	]);
	type('three');
	await vi.waitFor(() => expect(row('Amelie Lefebvre').textContent).toContain('amelie.three'));
	fireEvent.click(row('Amelie Lefebvre'));
	// Three of the same name (the line holds three on a computer, two and « +N » otherwise): each shows its detail.
	const shown = screen.getAllByRole('button', { name: /^Remove Amelie/ });
	expect(shown.length).toBeGreaterThanOrEqual(1);
	for (const chip of shown) {
		expect(chip.textContent).toMatch(/^amelie\.\w+@example\.com$/);
		expect(chip.getAttribute('aria-label')).toContain('Amelie Lefebvre');
	}
	// Rows are unchanged: the name, with the e-mail on its own line.
	expect(row('Amelie Lefebvre').textContent).toMatch(/^Amelie Lefebvreamelie\.three@example\.com/);
});

test('one guard for the whole panel: the second click of a double click on another button does nothing', async () => {
	await open({ items: people(8) });
	// « Choose all » under the second click of a double click on the first row.
	fireEvent.click(row('Person 0'), { detail: 1 });
	fireEvent.click(screen.getByRole('button', { name: 'Choose all' }), { detail: 2 });
	expect(screen.getByRole('button', { name: 'Add 1 person' })).toBeTruthy();
	// The same on a chip: the chip that takes the place of the removed one is not removed too.
	fireEvent.click(row('Person 2'), { detail: 1 });
	fireEvent.click(screen.getByRole('button', { name: /^Remove Person 0,/ }), { detail: 1 });
	fireEvent.click(screen.getByRole('button', { name: /^Remove Person 2,/ }), { detail: 2 });
	expect(screen.getByRole('button', { name: 'Add 1 person' })).toBeTruthy();
	// Two separate quick clicks (detail 1 each) and the keyboard (detail 0) count.
	fireEvent.click(row('Person 4'), { detail: 1 });
	fireEvent.click(row('Person 5'), { detail: 1 });
	fireEvent.click(row('Person 6'), { detail: 0 });
	expect(screen.getByRole('button', { name: 'Add 4 people' })).toBeTruthy();
});

/** An application whose router blocks: its Back button says « a leave is requested », the panel answers leave or stay. */
const Routed = ({
	spies,
	...props
}: { spies: { leave: () => void; stay: () => void } } & Parameters<typeof Host>[0]) => {
	const [blocked, setBlocked] = useState(false);
	return (
		<>
			<button type="button" onClick={() => setBlocked(true)}>
				Browser back
			</button>
			<Host
				{...props}
				leaveRequest={
					blocked
						? {
								onLeave: () => {
									spies.leave();
									setBlocked(false);
								},
								onStay: () => {
									spies.stay();
									setBlocked(false);
								},
							}
						: undefined
				}
			/>
		</>
	);
};
const routed = async (props: Parameters<typeof Host>[0] = {}) => {
	const spies = { leave: vi.fn<() => void>(), stay: vi.fn<() => void>() };
	const onOpenChange = vi.fn<(open: boolean) => void>();
	render(<Routed spies={spies} onOpenChange={onOpenChange} {...props} />);
	fireEvent.click(screen.getByRole('button', { name: 'Open' }));
	await screen.findByRole('dialog', { name: 'Add members' });
	await vi.waitFor(() => expect(screen.queryByText('Loading')).toBeNull());
	return { spies, onOpenChange };
};
const back = () => fireEvent.click(screen.getByRole('button', { name: 'Browser back', hidden: true }));

test("a leave requested by the app asks the panel's own question: Stay answers stay, Escape too; Leave answers leave", async () => {
	const { spies, onOpenChange } = await routed();
	fireEvent.click(row('Person 0'));
	back();
	let window = await warn('Leave without adding?');
	await vi.waitFor(() => expect(document.activeElement).toBe(within(window).getByRole('button', { name: 'Stay' })));
	fireEvent.click(within(window).getByRole('button', { name: 'Stay' }));
	expect(spies.stay).toHaveBeenCalledTimes(1);
	expect(spies.leave).not.toHaveBeenCalled();
	back();
	window = await warn('Leave without adding?');
	fireEvent.keyDown(window, { key: 'Escape' });
	await vi.waitFor(() => expect(spies.stay).toHaveBeenCalledTimes(2));
	back();
	window = await warn('Leave without adding?');
	fireEvent.click(within(window).getByRole('button', { name: 'Leave' }));
	await vi.waitFor(() => expect(spies.leave).toHaveBeenCalledTimes(1));
	// The router, not the panel, closes it: the panel does not ask to close itself.
	expect(onOpenChange).not.toHaveBeenCalledWith(false);
});

test('a leave requested with nothing chosen is answered leave at once, with no window', async () => {
	const { spies } = await routed();
	back();
	await vi.waitFor(() => expect(spies.leave).toHaveBeenCalledTimes(1));
	expect(screen.queryByRole('alertdialog')).toBeNull();
});

test('a leave requested while saving is answered stay, as Escape does; after a full save it is answered leave', async () => {
	let finish: () => void = () => {};
	const onSave = vi.fn<(batch: AddPanelItem[]) => Promise<undefined>>(
		() => new Promise((resolve) => (finish = () => resolve(undefined))),
	);
	const { spies } = await routed({ onSave, stayOpen: true });
	fireEvent.click(row('Person 0'));
	fireEvent.click(screen.getByRole('button', { name: 'Add 1 person' }));
	fireEvent.click(within(await confirm()).getByRole('button', { name: 'Confirm 1 person' }));
	await vi.waitFor(() => expect(onSave).toHaveBeenCalled());
	back();
	await vi.waitFor(() => expect(spies.stay).toHaveBeenCalledTimes(1));
	await act(async () => finish());
	await vi.waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
	back();
	await vi.waitFor(() => expect(spies.leave).toHaveBeenCalledTimes(1));
	expect(screen.queryByRole('alertdialog')).toBeNull();
});

/** An application whose router blocks EVERY navigation while there are choices, the close of the panel included. */
const Blocking = ({ spies }: { spies: { leave: () => void; stay: () => void } }) => {
	const [chosen, setChosen] = useState(0);
	const [blocked, setBlocked] = useState(false);
	return (
		<Host
			stayOpen
			onChoicesChange={setChosen}
			onOpenChange={(next) => {
				// Closing is a navigation: blocked while something is chosen.
				if (!next && chosen > 0) {
					setBlocked(true);
				}
			}}
			leaveRequest={
				blocked
					? {
							onLeave: () => {
								spies.leave();
								setBlocked(false);
							},
							onStay: () => {
								spies.stay();
								setBlocked(false);
							},
						}
					: undefined
			}
		/>
	);
};

test.each([
	['Escape', () => fireEvent.keyDown(screen.getByRole('dialog', { name: 'Add members' }), { key: 'Escape' })],
	['Cancel', () => fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))],
	['the cross', () => fireEvent.click(screen.getByRole('button', { name: 'Close' }))],
])(
	"%s then « Leave », with a close that goes through the app's blocker: one question, one answer",
	async (_name, close) => {
		const spies = { leave: vi.fn<() => void>(), stay: vi.fn<() => void>() };
		render(<Blocking spies={spies} />);
		fireEvent.click(screen.getByRole('button', { name: 'Open' }));
		await screen.findByRole('dialog', { name: 'Add members' });
		await vi.waitFor(() => expect(screen.queryByText('Loading')).toBeNull());
		fireEvent.click(row('Person 0'));
		close();
		fireEvent.click(within(await warn('Leave without adding?')).getByRole('button', { name: 'Leave' }));
		await vi.waitFor(() => expect(spies.leave).toHaveBeenCalledTimes(1));
		await new Promise((done) => setTimeout(done, 100));
		expect(screen.queryByRole('alertdialog', { hidden: true })).toBeNull();
		expect(spies.leave).toHaveBeenCalledTimes(1);
		expect(spies.stay).not.toHaveBeenCalled();
		// A new choice is a new question.
		fireEvent.click(row('Person 2'));
		fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
		await warn('Leave without adding?');
	},
);

test('a request answered by « Stay » twice (double click) answers once', async () => {
	const { spies } = await routed();
	fireEvent.click(row('Person 0'));
	back();
	const stay = within(await warn('Leave without adding?')).getByRole('button', { name: 'Stay' });
	fireEvent.click(stay);
	fireEvent.click(stay);
	expect(spies.stay).toHaveBeenCalledTimes(1);
});

test('« Leave » ignored by the application: the next Escape asks again', async () => {
	render(<Host stayOpen />);
	fireEvent.click(screen.getByRole('button', { name: 'Open' }));
	await screen.findByRole('dialog', { name: 'Add members' });
	await vi.waitFor(() => expect(screen.queryByText('Loading')).toBeNull());
	fireEvent.click(row('Person 0'));
	fireEvent.keyDown(screen.getByRole('dialog', { name: 'Add members' }), { key: 'Escape' });
	fireEvent.click(within(await warn('Leave without adding?')).getByRole('button', { name: 'Leave' }));
	await new Promise((done) => setTimeout(done, 100));
	fireEvent.keyDown(screen.getByRole('dialog', { name: 'Add members' }), { key: 'Escape' });
	await warn('Leave without adding?');
});

const states = (): AddPanelItem[] => [
	{ id: 'a', name: 'Plain', picture: <i>A</i> },
	{ id: 'w', name: 'Careful', picture: <i>W</i>, warning: 'Billed above the free ones.' },
	{
		id: 'u',
		name: 'Blocked',
		picture: <i>U</i>,
		unavailable: 'This platform is not supported yet, so it cannot be imported.',
	},
];

test('an unavailable row is off, described by its reason, with its own icon; « Choose all » and the count skip it', async () => {
	await open({ items: states() });
	const blocked = row('Blocked');
	expect(blocked).toHaveProperty('disabled', true);
	expect(blocked.getAttribute('aria-pressed')).toBeNull();
	const reason = screen.getByText('This platform is not supported yet, so it cannot be imported.');
	expect(blocked.getAttribute('aria-describedby')).toBe(reason.id);
	// Its own sign, not the check of a row that is already there.
	expect(blocked.querySelector('svg')).toBeTruthy();
	fireEvent.click(blocked);
	expect(screen.getByRole('button', { name: 'Add' })).toHaveProperty('disabled', true);
	fireEvent.click(screen.getByRole('button', { name: 'Choose all' }));
	expect(screen.getByRole('button', { name: 'Add 2 people' })).toBeTruthy();
	expect(row('Blocked').getAttribute('aria-pressed')).toBeNull();
});

test('a note has one look and three tones: a warning on a row that can be chosen, the reason of an unavailable row, a refusal', async () => {
	await open({
		items: states(),
		onSave: async (batch) => ({ refused: [{ id: batch[0]!.id, reason: 'The server said no.' }] }),
	});
	const warning = screen.getByText('Billed above the free ones.');
	const reason = screen.getByText(/not supported yet/);
	expect(warning.className).toContain('text-status-warning');
	expect(reason.className).toContain('text-muted-foreground');
	expect(row('Careful').getAttribute('aria-describedby')).toBe(warning.id);
	// A warning does not stop the choice.
	fireEvent.click(row('Careful'));
	expect(row('Careful').getAttribute('aria-pressed')).toBe('true');
	fireEvent.click(screen.getByRole('button', { name: 'Add 1 person' }));
	fireEvent.click(within(await confirm()).getByRole('button', { name: 'Confirm 1 person' }));
	const refusal = await screen.findByText('The server said no.');
	expect(refusal.className).toContain('text-destructive');
	for (const note of [warning, reason, refusal]) {
		expect(note.className).toContain('text-[13px]');
		expect(note.className).toContain('break-words');
	}
});

test('the picture slot is a circle, or a rounded square on demand, in the row and in the confirmation', async () => {
	await open({ items: states() });
	const slot = () => row('Plain').querySelector('[aria-hidden]');
	expect(slot()?.className).toContain('rounded-full');
	cleanup();
	await open({ items: states(), pictureFrame: 'square' });
	expect(slot()?.className).toContain('rounded-lg');
	fireEvent.click(row('Plain'));
	fireEvent.click(screen.getByRole('button', { name: 'Add 1 person' }));
	const picture = within(await confirm()).getByText('A').parentElement;
	expect(picture?.className).toContain('rounded-lg');
});

test('someone chosen who comes back unavailable leaves the choices, like one who is there; if it becomes possible again he is free, not chosen', async () => {
	const onSave = vi.fn<(batch: AddPanelItem[]) => Promise<undefined>>(async () => undefined);
	const all = people(6).map((item) => ({ ...item, present: undefined }));
	const search: AddPanelSearchFn = async (query) => {
		const found = all.filter((item) => item.name.toLowerCase().includes(query.trim().toLowerCase()));
		return {
			items: found.map((item) =>
				query === 'person 0' && item.id === 'p0' ? { ...item, unavailable: 'Not supported yet.' } : item,
			),
			total: found.length,
		};
	};
	await open({ search, onSave });
	fireEvent.click(row('Person 0'));
	fireEvent.click(row('Person 2'));
	expect(screen.getByRole('button', { name: 'Add 2 people' })).toBeTruthy();
	type('person 0');
	await vi.waitFor(() => expect(screen.getByRole('button', { name: 'Add 1 person' })).toBeTruthy());
	fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
	await screen.findByRole('button', { name: 'Person 5' });
	// It may become possible again: free, but not chosen.
	expect(row('Person 0').getAttribute('aria-pressed')).toBe('false');
	expect(screen.getByRole('button', { name: 'Add 1 person' })).toBeTruthy();
	fireEvent.click(screen.getByRole('button', { name: 'Add 1 person' }));
	fireEvent.click(within(await confirm()).getByRole('button', { name: 'Confirm 1 person' }));
	await vi.waitFor(() => expect(onSave).toHaveBeenCalledOnce());
	expect(onSave.mock.calls[0]?.[0]?.map((item) => item.id)).toEqual(['p2']);
});

test('the confirmation repeats the warning of a chosen row; a row that is there shows none', async () => {
	await open({
		items: [
			{ id: 'w', name: 'Careful', warning: 'Billed above the free ones.' },
			{ id: 'k', name: 'Here', present: true, warning: 'Check it before you add it.' },
		],
	});
	expect(screen.queryByText('Check it before you add it.')).toBeNull();
	fireEvent.click(row('Careful'));
	expect(screen.getAllByText('Billed above the free ones.')).toHaveLength(1);
	fireEvent.click(screen.getByRole('button', { name: 'Add 1 person' }));
	const dialog = await confirm();
	expect(within(dialog).getByText('Billed above the free ones.').className).toContain('text-status-warning');
});

test('a refusal stays with its reason when the refresh after the save says the account is unavailable', async () => {
	let saved = false;
	const all = people(6).map((item) => ({ ...item, present: undefined }));
	const search: AddPanelSearchFn = async () => ({
		items: all.map((item) => (saved && item.id === 'p0' ? { ...item, unavailable: 'Not supported yet.' } : item)),
		total: all.length,
	});
	const onSave = refusing(['p0']);
	await open({
		search,
		onSave: async (batch) => {
			saved = true;
			return onSave(batch);
		},
	});
	fireEvent.click(row('Person 0'));
	fireEvent.click(row('Person 2'));
	fireEvent.click(screen.getByRole('button', { name: 'Add 2 people' }));
	fireEvent.click(within(await confirm()).getByRole('button', { name: 'Confirm 2 people' }));
	await vi.waitFor(() => expect(onSave).toHaveBeenCalledOnce());
	// The refused one stays chosen, with the server's reason, until the person takes it back.
	expect(await screen.findByText('Already invited')).toBeTruthy();
	expect(screen.getByRole('button', { name: 'Add 1 person' })).toBeTruthy();
});

test('AddPanel.Skeleton alone, outside the panel, draws its rows', () => {
	render(<AddPanel.Skeleton label="Loading" rows={2} />);
	expect(screen.getByText('Loading')).toBeTruthy();
});
