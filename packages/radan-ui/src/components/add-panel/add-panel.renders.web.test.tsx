// @vitest-environment jsdom
/* oxlint-disable anti-slop/no-module-mocking -- counts the renders of the real parts by wrapping them: the product has no seam for it, and a test-only prop would ship */
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

// Counts the renders of each part, by wrapping the real ones: the measure of « choosing renders the row, the chips and the footer ».
const counts = vi.hoisted(() => ({ rows: new Map<string, number>(), parts: new Map<string, number>() }));
const bump = (map: Map<string, number>, name: string) => map.set(name, (map.get(name) ?? 0) + 1);

vi.mock('./add-panel.search.web', async (original) => {
	const real = await original<typeof import('./add-panel.search.web')>();
	return {
		AddPanelSearch: (props: Parameters<typeof real.AddPanelSearch>[0]) => (
			bump(counts.parts, 'Search'),
			real.AddPanelSearch(props)
		),
		AddPanelChosen: (props: Parameters<typeof real.AddPanelChosen>[0]) => (
			bump(counts.parts, 'Chosen'),
			real.AddPanelChosen(props)
		),
	};
});
vi.mock('./add-panel.footer.web', async (original) => {
	const real = await original<typeof import('./add-panel.footer.web')>();
	return {
		...real,
		AddPanelFooter: (props: Parameters<typeof real.AddPanelFooter>[0]) => (
			bump(counts.parts, 'Footer'),
			real.AddPanelFooter(props)
		),
	};
});
vi.mock('./add-panel.list.web', async (original) => {
	const real = await original<typeof import('./add-panel.list.web')>();
	return {
		...real,
		AddPanelList: Object.assign(
			(props: Parameters<typeof real.AddPanelList>[0]) => (bump(counts.parts, 'List'), real.AddPanelList(props)),
			{},
		),
	};
});

import { useState } from 'react';

import { Host, people, Words } from './add-panel.testing';
import { AddPanel, type AddPanelItem } from './add-panel.web';

// A row marks the matched text of its name with `highlight` each time it renders: a highlight that counts tells how many
// times each row rendered (a picture would not: React keeps the same element as it is).
const probe = (text: string) => (text.startsWith('Person ') && bump(counts.rows, text), text);
const items = people(250);
const reset = () => {
	counts.rows.clear();
	counts.parts.clear();
};

beforeEach(async () => {
	reset();
	render(<Host items={items} total={250} itemsFor="" highlight={probe} />);
	fireEvent.click(screen.getByRole('button', { name: 'Open' }));
	await screen.findByRole('dialog');
});
afterEach(cleanup);

test('250 rows: choosing one renders that row, the chips and the footer, and nothing else', () => {
	expect(counts.rows.size).toBe(250);
	reset();
	fireEvent.click(screen.getByRole('button', { name: 'Person 7' }));
	expect([...counts.rows]).toEqual([['Person 7', 1]]);
	expect(counts.parts.get('Chosen')).toBe(1);
	expect(counts.parts.get('Footer')).toBe(1);
	expect(counts.parts.has('List')).toBe(false);
	expect(counts.parts.has('Search')).toBe(false);
	// Taking it back again: the same, one row.
	reset();
	fireEvent.click(screen.getByRole('button', { name: 'Remove Person 7' }));
	expect([...counts.rows]).toEqual([['Person 7', 1]]);
});

test('250 rows: typing renders the search box, not the list', () => {
	const box = screen.getByRole('textbox', { name: 'Search people' });
	fireEvent.change(box, { target: { value: 'p' } });
	reset();
	fireEvent.change(box, { target: { value: 'pe' } });
	fireEvent.change(box, { target: { value: 'per' } });
	expect(counts.rows.size).toBe(0);
	expect(counts.parts.has('List')).toBe(false);
	expect(counts.parts.get('Search')).toBe(2);
});

test('250 rows: a keystroke renders no row before the app has answered it', () => {
	cleanup();
	reset();
	render(<Host items={items} total={250} itemsFor="" highlight={probe} />);
	fireEvent.click(screen.getByRole('button', { name: 'Open' }));
	const box = screen.getByRole('textbox', { name: 'Search people' });
	reset();
	// The app keeps its answer for « » while the person types: the rows stay as they are, dimmed.
	fireEvent.change(box, { target: { value: 'P' } });
	fireEvent.change(box, { target: { value: 'Pe' } });
	expect([...counts.rows]).toEqual([]);
});

// An application as it is written: it keeps the query in its state, and answers at once from data it already holds.
const Typing = () => {
	const [open, setOpen] = useState(true);
	const [query, setQuery] = useState('');
	const [other, setOther] = useState(0);
	const shown: AddPanelItem[] = items.filter((item) => item.name.toLowerCase().includes(query.toLowerCase()));
	return (
		<>
			<button type="button" onClick={() => setOther((so) => so + 1)}>
				Other {other}
			</button>
			<AddPanel
				open={open}
				onOpenChange={setOpen}
				items={shown}
				total={shown.length}
				itemsFor={query}
				onSearchChange={setQuery}
				onSave={async () => undefined}
			>
				<Words highlight={probe} />
			</AddPanel>
		</>
	);
};

test('250 rows, the app keeps the query in its state: a render of the app that changes nothing renders no row', async () => {
	cleanup();
	render(<Typing />);
	await screen.findByRole('dialog');
	reset();
	fireEvent.click(screen.getByRole('button', { name: 'Other 0', hidden: true }));
	expect(screen.getByRole('button', { name: 'Other 1', hidden: true })).toBeTruthy();
	expect([...counts.rows]).toEqual([]);
});

test('250 rows, the app keeps the query in its state: an answer renders each row of the new list once, no more', async () => {
	cleanup();
	render(<Typing />);
	await screen.findByRole('dialog');
	reset();
	fireEvent.change(screen.getByRole('textbox', { name: 'Search people' }), { target: { value: 'Person 12' } });
	const shown = screen.getAllByRole('button', { name: /^Person 12/ });
	expect(shown).toHaveLength(11);
	expect(Math.max(...counts.rows.values())).toBe(1);
	expect(counts.rows.size).toBeLessThanOrEqual(11);
});
