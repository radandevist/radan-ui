// @vitest-environment jsdom
/* oxlint-disable anti-slop/no-module-mocking -- counts the renders of the real parts by wrapping them: the product has no seam for it, and a test-only prop would ship */
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

// Counts the renders of each part, by wrapping the real ones: the measure of « choosing renders the row, the chips and the footer ».
const counts = vi.hoisted(() => ({ rows: new Map<string, number>(), parts: new Map<string, number>() }));
const bump = (map: Map<string, number>, name: string) => map.set(name, (map.get(name) ?? 0) + 1);

vi.mock('./add-panel.row.web', async (original) => {
	const real = await original<typeof import('./add-panel.row.web')>();
	return {
		Row: (props: Parameters<typeof real.Row>[0]) => {
			bump(counts.rows, props.item.id);
			return real.Row(props);
		},
	};
});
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

import { Host, people } from './add-panel.testing';

const items = people(250);
const reset = () => {
	counts.rows.clear();
	counts.parts.clear();
};

beforeEach(async () => {
	reset();
	render(<Host items={items} total={250} />);
	fireEvent.click(screen.getByRole('button', { name: 'Open' }));
	await screen.findByRole('dialog');
});
afterEach(cleanup);

test('250 rows: choosing one renders that row, the chips and the footer, and nothing else', () => {
	expect(counts.rows.size).toBe(250);
	reset();
	fireEvent.click(screen.getByRole('button', { name: 'Person 7' }));
	expect([...counts.rows]).toEqual([['p7', 1]]);
	expect(counts.parts.get('Chosen')).toBe(1);
	expect(counts.parts.get('Footer')).toBe(1);
	expect(counts.parts.has('List')).toBe(false);
	expect(counts.parts.has('Search')).toBe(false);
	// Taking it back again: the same, one row.
	reset();
	fireEvent.click(screen.getByRole('button', { name: 'Remove Person 7' }));
	expect([...counts.rows]).toEqual([['p7', 1]]);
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
