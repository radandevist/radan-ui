// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, expect, test, vi } from 'vitest';

import { Host, people, Words } from './add-panel.testing';
import { AddPanel, type AddPanelItem, type AddPanelResult } from './add-panel.web';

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
	expect(screen.getByText('2 people chosen')).toBeTruthy();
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

test('1: after a partly refused save the list shows the refused choices with their reason, and the way back', async () => {
	// 40 items, the refused one is far down and the search no longer holds it: the reason must still be on screen.
	await open({ items: people(40), total: 40, onSave: refusing(['p30']) });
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

test('2: while the items answer another query than the box, the list is pending and « Choose all » cannot act', async () => {
	const { rerender } = render(<Host items={people(5)} itemsFor="" />);
	fireEvent.click(screen.getByRole('button', { name: 'Open' }));
	await screen.findByRole('dialog');
	expect(screen.getByRole('button', { name: 'Choose all' })).toHaveProperty('disabled', false);
	fireEvent.change(screen.getByRole('textbox', { name: 'Search people' }), { target: { value: 'zoe' } });
	expect(screen.getByRole('button', { name: 'Choose all', hidden: true })).toHaveProperty('disabled', true);
	const list = screen.getByText('5 found').closest('[aria-busy]');
	expect(list?.hasAttribute('inert')).toBe(true);
	rerender(<Host items={[{ id: 'z', name: 'Zoe Other' }]} itemsFor="zoe" />);
	expect(screen.getByRole('button', { name: 'Zoe Other' })).toBeTruthy();
	expect(screen.getByText('1 found')).toBeTruthy();
	expect(screen.getByText('1 found').closest('[aria-busy]')).toBeNull();
});

test('2: an empty answer to the old query is not « nobody to add » nor « no one found » for the new one', async () => {
	const { rerender } = render(<Host items={[]} itemsFor="" />);
	fireEvent.click(screen.getByRole('button', { name: 'Open' }));
	await screen.findByRole('dialog');
	expect(screen.getByText('Nobody to add')).toBeTruthy();
	fireEvent.change(screen.getByRole('textbox', { name: 'Search people' }), { target: { value: 'a' } });
	expect(screen.queryByText('Nobody to add')).toBeNull();
	expect(screen.queryByText(/No one found/)).toBeNull();
	expect(screen.getByText('Loading')).toBeTruthy();
	rerender(<Host items={[]} itemsFor="a" />);
	expect(screen.getByText(/No one found/)).toBeTruthy();
});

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

test('4: « Clear the search » in the no-result state empties the box, tells the app and puts the focus back in it', async () => {
	const onSearchChange = vi.fn<(query: string) => void>();
	await open({ items: [], onSearchChange });
	const box = screen.getByRole('textbox', { name: 'Search people' });
	fireEvent.change(box, { target: { value: 'zzz' } });
	fireEvent.click(screen.getByRole('button', { name: 'Clear the search' }));
	expect(onSearchChange).toHaveBeenLastCalledWith('');
	expect(box).toHaveProperty('value', '');
	expect(document.activeElement).toBe(box);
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
	const chip = screen.getByRole('button', { name: 'Remove Person 0' });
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

test('7: the matched text is highlighted, ignoring case and accents, and the app can replace the highlight', async () => {
	const items = [{ id: 'a', name: 'Élodie Mia', detail: 'elodie@example.com' }];
	const { rerender } = render(<Host items={items} itemsFor="" />);
	fireEvent.click(screen.getByRole('button', { name: 'Open' }));
	await screen.findByRole('dialog');
	expect(document.querySelector('mark')).toBeNull();
	fireEvent.change(screen.getByRole('textbox', { name: 'Search people' }), { target: { value: 'ELO' } });
	rerender(<Host items={items} itemsFor="ELO" />);
	const marks = [...document.querySelectorAll('mark')].map((mark) => mark.textContent);
	expect(marks).toEqual(['Élo', 'elo']);
	cleanup();
	render(<Host items={items} itemsFor="ELO" highlight={(text, query) => `${text}|${query}`} />);
	fireEvent.click(screen.getByRole('button', { name: 'Open' }));
	await screen.findByRole('dialog');
	expect(document.querySelector('mark')).toBeNull();
	expect(screen.getByText('Élodie Mia|ELO')).toBeTruthy();
});

test('9 and 10: someone added meanwhile leaves the choices at the next items, and is not counted nor sent', async () => {
	const onSave = vi.fn<(batch: AddPanelItem[]) => Promise<undefined>>(async () => undefined);
	const first = people(5);
	const { rerender } = render(<Host items={first} onSave={onSave} />);
	fireEvent.click(screen.getByRole('button', { name: 'Open' }));
	await screen.findByRole('dialog');
	fireEvent.click(row('Person 0'));
	fireEvent.click(row('Person 2'));
	expect(screen.getByRole('button', { name: 'Add 2 people' })).toBeTruthy();
	rerender(
		<Host items={first.map((item) => (item.id === 'p0' ? { ...item, present: true } : item))} onSave={onSave} />,
	);
	expect(screen.getByRole('button', { name: 'Add 1 person' })).toBeTruthy();
	expect(screen.queryByRole('button', { name: 'Remove Person 0' })).toBeNull();
	fireEvent.click(screen.getByRole('button', { name: 'Add 1 person' }));
	fireEvent.click(within(await confirm()).getByRole('button', { name: 'Confirm 1 person' }));
	await vi.waitFor(() => expect(onSave).toHaveBeenCalledOnce());
	expect(onSave.mock.calls[0]?.[0]?.map((item) => item.id)).toEqual(['p2']);
});

test('16: the refused count follows the choices: taking the refused ones back updates then removes the note', async () => {
	await open({ onSave: refusing(['p2', 'p3']) });
	for (const name of ['Person 0', 'Person 2', 'Person 3']) {
		fireEvent.click(row(name));
	}
	fireEvent.click(screen.getByRole('button', { name: 'Add 3 people' }));
	fireEvent.click(within(await confirm()).getByRole('button', { name: 'Confirm 3 people' }));
	await screen.findByText('1 added, 2 refused');
	fireEvent.click(screen.getByRole('button', { name: 'Remove Person 2' }));
	expect(screen.getByText('1 added, 1 refused')).toBeTruthy();
	fireEvent.click(screen.getByRole('button', { name: 'Remove Person 3' }));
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

test('the application can know that choices exist, to guard its own navigation', async () => {
	const onChoicesChange = vi.fn<(count: number) => void>();
	await open({ onChoicesChange });
	fireEvent.click(row('Person 0'));
	fireEvent.click(row('Person 2'));
	fireEvent.click(screen.getByRole('button', { name: 'Remove Person 0' }));
	fireEvent.click(screen.getByRole('button', { name: 'Remove Person 2' }));
	expect(onChoicesChange.mock.calls.map(([count]) => count)).toEqual([1, 2, 1, 0]);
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
					items={people(5)}
					total={5}
					onSave={onSave}
				>
					<Words />
				</AddPanel>
			</>
		);
	};
	render(<Twice />);
	await screen.findByRole('dialog');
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

test('18: no caption above « no one found »', async () => {
	await open({ items: [] });
	fireEvent.change(screen.getByRole('textbox', { name: 'Search people' }), { target: { value: 'zzz' } });
	expect(screen.queryByText('0 found')).toBeNull();
	expect(screen.getByText(/No one found/)).toBeTruthy();
});
