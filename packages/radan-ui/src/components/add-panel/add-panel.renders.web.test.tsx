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
import { AddPanel } from './add-panel.web';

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
	render(<Host items={items} total={250} highlight={probe} />);
	fireEvent.click(screen.getByRole('button', { name: 'Open' }));
	await screen.findByRole('dialog');
	await screen.findByRole('button', { name: 'Person 7' });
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
	fireEvent.click(screen.getByRole('button', { name: /^Remove Person 7,/ }));
	expect([...counts.rows]).toEqual([['Person 7', 1]]);
});

test('250 rows: a keystroke renders the search box, and no row before the answer is there', () => {
	const box = screen.getByRole('textbox', { name: 'Search people' });
	reset();
	fireEvent.change(box, { target: { value: 'P' } });
	fireEvent.change(box, { target: { value: 'Pe' } });
	expect(counts.rows.size).toBe(0);
	expect(counts.parts.get('Search')).toBe(2);
});

// An application as it is written: it re-renders for its own reasons, and builds its items (pictures included) inside its search.
const Busy = () => {
	const [other, setOther] = useState(0);
	const [open, setOpen] = useState(true);
	return (
		<>
			<button type="button" onClick={() => setOther((so) => so + 1)}>
				Other {other}
			</button>
			<AddPanel
				open={open}
				onOpenChange={setOpen}
				search={async (query) => {
					const found = people(250).filter((item) => item.name.toLowerCase().includes(query.toLowerCase()));
					// A picture written inline in the search, new at each answer: the usual way.
					return { items: found.map((item) => ({ ...item, picture: <b>{item.id}</b> })), total: found.length };
				}}
				debounce={0}
				onSave={async () => undefined}
			>
				<Words highlight={probe} />
			</AddPanel>
		</>
	);
};

test('250 rows, a picture written inline in the search: a render of the app that changes nothing renders no row', async () => {
	cleanup();
	render(<Busy />);
	await screen.findByRole('button', { name: 'Person 7' });
	reset();
	fireEvent.click(screen.getByRole('button', { name: 'Other 0', hidden: true }));
	expect(screen.getByRole('button', { name: 'Other 1', hidden: true })).toBeTruthy();
	expect([...counts.rows]).toEqual([]);
});

test('250 rows: an answer renders each row of the new list once, no more', async () => {
	cleanup();
	render(<Busy />);
	await screen.findByRole('button', { name: 'Person 7' });
	reset();
	fireEvent.change(screen.getByRole('textbox', { name: 'Search people' }), { target: { value: 'Person 12' } });
	await vi.waitFor(() =>
		expect(screen.getAllByRole('button', { name: /^(Add|Remove|Person)/ }).length).toBeLessThan(30),
	);
	await vi.waitFor(() => expect(counts.rows.size).toBeGreaterThan(0));
	expect(Math.max(...counts.rows.values())).toBe(1);
	expect(counts.rows.size).toBeLessThanOrEqual(11);
});
