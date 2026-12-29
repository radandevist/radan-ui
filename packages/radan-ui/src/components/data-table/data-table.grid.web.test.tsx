// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { nextCell } from './data-table.grid';
import { DataTable, type DataTableColumn } from './data-table.web';

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
});

const Icon = () => <svg />;
const columns: DataTableColumn[] = [
	{ id: 'id', width: 100, icon: Icon, label: 'ID' },
	{ id: 'name', icon: Icon, label: 'Name' },
	{ id: 'total', width: 100, icon: Icon, label: 'Total' },
];

const Grid = ({ initial = ['A', 'B', 'C'], onOpen }: { initial?: string[]; onOpen?: (id: string) => void }) => {
	const [rows, setRows] = useState(initial);
	return (
		<>
			<button type="button" onClick={() => setRows(['A'])}>
				shrink
			</button>
			<button type="button" onClick={() => setRows((r) => [...r].reverse())}>
				reverse
			</button>
			<button type="button" onClick={() => setRows((r) => ['Z', ...r])}>
				insert
			</button>
			<DataTable columns={columns} navigation="grid">
				<DataTable.Table aria-label="Orders">
					<DataTable.Head />
					<DataTable.Body>
						{rows.map((id) => (
							<DataTable.Row key={id} onKeyDown={(e) => e.key === 'Enter' && onOpen?.(id)}>
								<DataTable.Cell>{id}1</DataTable.Cell>
								<DataTable.Cell>{id}2</DataTable.Cell>
								<DataTable.Cell>
									{id}3 <button type="button">act {id}</button>
								</DataTable.Cell>
							</DataTable.Row>
						))}
						<DataTable.Empty>Nothing</DataTable.Empty>
					</DataTable.Body>
				</DataTable.Table>
			</DataTable>
		</>
	);
};

const cell = (name: string) => screen.getByRole('gridcell', { name: new RegExp(`^${name}`) });

describe('nextCell', () => {
	it('moves by one, to the row ends, and stops at the edges', () => {
		expect(nextCell('ArrowDown', 0, 1, 3, 3)).toEqual({ row: 1, col: 1 });
		expect(nextCell('ArrowUp', 0, 1, 3, 3)).toBeNull();
		expect(nextCell('ArrowRight', 1, 2, 3, 3)).toBeNull();
		expect(nextCell('ArrowLeft', 1, 1, 3, 3)).toEqual({ row: 1, col: 0 });
		expect(nextCell('Home', 1, 2, 3, 3)).toEqual({ row: 1, col: 0 });
		expect(nextCell('End', 1, 0, 3, 3)).toEqual({ row: 1, col: 2 });
		expect(nextCell('Enter', 1, 1, 3, 3)).toBeNull();
	});
});

describe('DataTable navigation="grid"', () => {
	it('is a labelled grid of gridcells', () => {
		render(<Grid />);
		expect(screen.getByRole('grid', { name: 'Orders' })).toBeTruthy();
		expect(screen.getAllByRole('gridcell')).toHaveLength(9);
	});

	it('makes one cell the tab stop', () => {
		render(<Grid />);
		const stops = screen.getAllByRole('gridcell').filter((c) => c.tabIndex === 0);
		expect(stops).toEqual([cell('A1')]);
	});

	it('moves focus with the arrows, Home and End, and rolls the tab stop', () => {
		render(<Grid />);
		cell('A1').focus();
		fireEvent.keyDown(cell('A1'), { key: 'ArrowRight' });
		expect(document.activeElement).toBe(cell('A2'));
		fireEvent.keyDown(cell('A2'), { key: 'ArrowDown' });
		expect(document.activeElement).toBe(cell('B2'));
		fireEvent.keyDown(cell('B2'), { key: 'End' });
		expect(document.activeElement).toBe(cell('B3'));
		fireEvent.keyDown(cell('B3'), { key: 'Home' });
		expect(document.activeElement).toBe(cell('B1'));
		fireEvent.keyDown(cell('B1'), { key: 'ArrowUp' });
		expect(document.activeElement).toBe(cell('A1'));
		cell('C2').focus();
		expect(screen.getAllByRole('gridcell').filter((c) => c.tabIndex === 0)).toEqual([cell('C2')]);
	});

	it('does not move past an edge, nor into the spacer or the empty row', () => {
		render(<Grid />);
		cell('C3').focus();
		fireEvent.keyDown(cell('C3'), { key: 'ArrowDown' });
		fireEvent.keyDown(cell('C3'), { key: 'ArrowRight' });
		expect(document.activeElement).toBe(cell('C3'));
	});

	it('leaves the keys of a control inside a cell alone, and Enter to the row', () => {
		const onOpen = vi.fn<(id: string) => void>();
		render(<Grid onOpen={onOpen} />);
		const button = screen.getByRole('button', { name: 'act A' });
		button.focus();
		expect(fireEvent.keyDown(button, { key: 'ArrowRight' })).toBe(true);
		expect(document.activeElement).toBe(button);
		fireEvent.keyDown(cell('B2'), { key: 'Enter' });
		expect(onOpen).toHaveBeenCalledWith('B');
	});

	it('keeps a tab stop, and the focus, when the focused row goes', async () => {
		render(<Grid />);
		cell('C2').focus();
		fireEvent.click(screen.getByRole('button', { name: 'shrink' }));
		await vi.waitFor(() => {
			expect(screen.getAllByRole('gridcell').filter((c) => c.tabIndex === 0)).toEqual([cell('A2')]);
			expect(document.activeElement).toBe(cell('A2'));
		});
	});

	it('does not take the focus back after it left the grid', async () => {
		render(<Grid />);
		cell('C2').focus();
		screen.getByRole('button', { name: 'shrink' }).focus();
		await vi.waitFor(() => {
			expect(document.activeElement).toBe(screen.getByRole('button', { name: 'shrink' }));
		});
	});

	it('does not pull the focus back when it went nowhere and the stop row is then removed', async () => {
		render(<Grid />);
		const stop = cell('C2');
		stop.focus();
		stop.blur();
		await new Promise((r) => setTimeout(r, 5));
		fireEvent.click(screen.getByRole('button', { name: 'shrink' }));
		await vi.waitFor(() => {
			expect(screen.queryByRole('gridcell', { name: /^C2/ })).toBeNull();
		});
		await new Promise((r) => setTimeout(r, 5));
		expect(document.activeElement).toBe(document.body);
	});

	it('reaches the totals row with the arrows', () => {
		render(
			<DataTable columns={columns} navigation="grid">
				<DataTable.Table aria-label="Totals">
					<DataTable.Footer
						totals={
							new Map([
								['id', 'T1'],
								['name', 'T2'],
								['total', 'T3'],
							])
						}
					/>
					<DataTable.Body>
						<DataTable.Row>
							<DataTable.Cell>R1</DataTable.Cell>
							<DataTable.Cell>R2</DataTable.Cell>
							<DataTable.Cell>R3</DataTable.Cell>
						</DataTable.Row>
					</DataTable.Body>
				</DataTable.Table>
			</DataTable>,
		);
		cell('R2').focus();
		fireEvent.keyDown(cell('R2'), { key: 'ArrowDown' });
		expect(document.activeElement).toBe(cell('T2'));
		fireEvent.keyDown(cell('T2'), { key: 'ArrowRight' });
		expect(document.activeElement).toBe(cell('T3'));
		fireEvent.keyDown(cell('T3'), { key: 'ArrowUp' });
		expect(document.activeElement).toBe(cell('R3'));
	});

	it('pads the scroll box of the cell it focuses, and finds the totals through a wrapper', () => {
		const { container } = render(
			<DataTable columns={columns} navigation="grid">
				<DataTable.Table aria-label="Totals">
					<DataTable.Footer
						totals={
							new Map([
								['id', 'T1'],
								['name', 'T2'],
								['total', 'T3'],
							])
						}
					/>
					<div>
						<DataTable.Body>
							<DataTable.Row>
								<DataTable.Cell>R1</DataTable.Cell>
								<DataTable.Cell>R2</DataTable.Cell>
								<DataTable.Cell>R3</DataTable.Cell>
							</DataTable.Row>
						</DataTable.Body>
					</div>
				</DataTable.Table>
			</DataTable>,
		);
		const foot = container.querySelector<HTMLElement>('[data-grid-foot]');
		cell('R2').focus();
		fireEvent.keyDown(cell('R2'), { key: 'ArrowDown' });
		expect(document.activeElement).toBe(cell('T2'));
		fireEvent.keyDown(cell('T2'), { key: 'ArrowLeft' });
		expect(document.activeElement).toBe(cell('T1'));
		expect(foot?.style.scrollPaddingLeft).toBe('0px');
	});

	it('moves the tab stop off a totals cell when only the footer goes', async () => {
		const Totals = () => {
			const [on, setOn] = useState(true);
			return (
				<DataTable columns={columns} navigation="grid">
					<button type="button" onClick={() => setOn(false)}>
						drop
					</button>
					<DataTable.Table aria-label="Totals">
						{on && <DataTable.Footer totals={new Map([['id', 'T1']])} />}
						<DataTable.Body>
							<DataTable.Row>
								<DataTable.Cell>R1</DataTable.Cell>
							</DataTable.Row>
						</DataTable.Body>
					</DataTable.Table>
				</DataTable>
			);
		};
		render(<Totals />);
		cell('T1').focus();
		expect(cell('T1').tabIndex).toBe(0);
		fireEvent.click(screen.getByRole('button', { name: 'drop' }));
		await vi.waitFor(() => {
			expect(cell('R1').tabIndex).toBe(0);
		});
	});

	it('keeps the tab stop on the focused cell when rows are reordered or inserted', async () => {
		render(<Grid />);
		const focused = cell('B2');
		focused.focus();
		fireEvent.click(screen.getByRole('button', { name: 'reverse' }));
		await vi.waitFor(() => {
			expect(screen.getAllByRole('gridcell').filter((c) => c.tabIndex === 0)).toEqual([focused]);
		});
		fireEvent.click(screen.getByRole('button', { name: 'insert' }));
		await vi.waitFor(() => {
			expect(screen.getAllByRole('gridcell').filter((c) => c.tabIndex === 0)).toEqual([focused]);
		});
		expect(document.activeElement).toBe(focused);
	});

	it('keeps the wanted column through a shorter row', () => {
		render(<Groups />);
		cell('L3').focus();
		fireEvent.keyDown(cell('L3'), { key: 'ArrowDown' });
		expect(document.activeElement).toBe(cell('F1'));
		fireEvent.keyDown(cell('F1'), { key: 'ArrowDown' });
		expect(document.activeElement).toBe(cell('M3'));
	});

	it('names the columns: the headers belong to the grid', () => {
		render(<Grid />);
		const grid = screen.getByRole('grid', { name: 'Orders' });
		expect(grid.contains(screen.getByRole('columnheader', { name: 'Total' }))).toBe(true);
		expect(grid.querySelectorAll('[role="row"]').length).toBeGreaterThan(3);
		expect(screen.queryByRole('table')).toBeNull();
	});

	it('stays a plain table without it', () => {
		render(
			<DataTable columns={columns}>
				<DataTable.Table>
					<DataTable.Body>
						<DataTable.Row>
							<DataTable.Cell>x</DataTable.Cell>
						</DataTable.Row>
					</DataTable.Body>
				</DataTable.Table>
			</DataTable>,
		);
		expect(screen.queryByRole('grid')).toBeNull();
		expect(screen.getByRole('cell', { name: 'x' }).hasAttribute('tabindex')).toBe(false);
	});
});

describe('DataTable fluid column and row height', () => {
	it('lets a column without width take the rest, with a minimum in the table width', () => {
		const { container } = render(
			<DataTable columns={columns}>
				<DataTable.Table>
					<DataTable.Body />
				</DataTable.Table>
			</DataTable>,
		);
		const tableEl = container.querySelector('table');
		expect(tableEl?.style.minWidth).toBe('360px');
		const cols = container.querySelectorAll('col');
		expect(cols[0]?.style.width).toBe('100px');
		expect(cols[1]?.style.width).toBe('');
	});

	it('sets the row height, 48 by default', () => {
		const rowHeightClass = (rowHeight?: 44 | 56) => {
			const { container, unmount } = render(
				<DataTable columns={columns} rowHeight={rowHeight}>
					<DataTable.Table>
						<DataTable.Body>
							<DataTable.Row>
								<DataTable.Cell>x</DataTable.Cell>
							</DataTable.Row>
						</DataTable.Body>
					</DataTable.Table>
				</DataTable>,
			);
			const tr = container.querySelector<HTMLElement>('tbody tr');
			if (!tr) {
				throw new Error('no row');
			}
			const out = ['h-11', 'h-12', 'h-14'].filter((c) => tr.classList.contains(c));
			unmount();
			return out;
		};
		expect(rowHeightClass()).toEqual(['h-12']);
		expect(rowHeightClass(44)).toEqual(['h-11']);
		expect(rowHeightClass(56)).toEqual(['h-14']);
	});
});

const Groups = () => (
	<DataTable columns={columns} rowHeight={56} navigation="grid">
		<DataTable.Table aria-label="Groups">
			<DataTable.Body>
				<DataTable.Group open={false}>
					<DataTable.Group.Head>
						<DataTable.Cell>folded head</DataTable.Cell>
					</DataTable.Group.Head>
					<DataTable.Group.Lines>
						<DataTable.Group.Line>
							<DataTable.Cell>hidden1</DataTable.Cell>
							<DataTable.Cell>hidden2</DataTable.Cell>
							<DataTable.Cell>hidden3</DataTable.Cell>
						</DataTable.Group.Line>
					</DataTable.Group.Lines>
				</DataTable.Group>
				<DataTable.Group>
					<DataTable.Group.Head>
						<DataTable.Cell>H1</DataTable.Cell>
					</DataTable.Group.Head>
					<DataTable.Group.Lines>
						<DataTable.Group.Line>
							<DataTable.Cell>L1</DataTable.Cell>
							<DataTable.Cell>L2</DataTable.Cell>
							<DataTable.Cell>L3</DataTable.Cell>
						</DataTable.Group.Line>
						<DataTable.Group.Foot>
							<DataTable.Cell>F1</DataTable.Cell>
						</DataTable.Group.Foot>
					</DataTable.Group.Lines>
				</DataTable.Group>
				<DataTable.Row>
					<DataTable.Cell>M1</DataTable.Cell>
					<DataTable.Cell>M2</DataTable.Cell>
					<DataTable.Cell>M3</DataTable.Cell>
				</DataTable.Row>
			</DataTable.Body>
		</DataTable.Table>
	</DataTable>
);

describe('DataTable grid with groups', () => {
	it('skips a folded group and the spacer bands, and a short head takes the last cell', () => {
		render(<Groups />);
		expect(screen.getByRole('gridcell', { name: 'folded head' }).tabIndex).toBe(0);
		cell('folded head').focus();
		fireEvent.keyDown(cell('folded head'), { key: 'ArrowDown' });
		expect(document.activeElement).toBe(cell('H1'));
		fireEvent.keyDown(cell('H1'), { key: 'ArrowDown' });
		expect(document.activeElement).toBe(cell('L1'));
		fireEvent.keyDown(cell('L1'), { key: 'ArrowRight' });
		fireEvent.keyDown(cell('L2'), { key: 'ArrowDown' });
		expect(document.activeElement).toBe(cell('F1'));
		fireEvent.keyDown(cell('F1'), { key: 'ArrowDown' });
		expect(document.activeElement).toBe(cell('M2'));
		fireEvent.keyDown(cell('M2'), { key: 'ArrowDown' });
		expect(document.activeElement).toBe(cell('M2'));
	});
});

describe('DataTable shape in the head, footer and skeleton', () => {
	it('gives the head and footer tables the same fluid column', () => {
		const { container } = render(
			<DataTable columns={columns}>
				<DataTable.Table>
					<DataTable.Head />
					<DataTable.Footer totals={new Map()} />
					<DataTable.Body />
				</DataTable.Table>
			</DataTable>,
		);
		const tables = container.querySelectorAll('table');
		expect(tables).toHaveLength(3);
		for (const t of tables) {
			expect(t.style.minWidth).toBe('360px');
			const cols = t.querySelectorAll('col');
			expect(cols[0]?.style.width).toBe('100px');
			expect(cols[1]?.style.width).toBe('');
		}
	});

	it('gives the skeleton and a group head the row height', () => {
		const { container } = render(
			<DataTable.Skeleton columns={columns} rowHeight={56}>
				<DataTable.Row>
					<DataTable.Cell>x</DataTable.Cell>
				</DataTable.Row>
				<DataTable.Group>
					<DataTable.Group.Head>
						<DataTable.Cell>g</DataTable.Cell>
					</DataTable.Group.Head>
				</DataTable.Group>
			</DataTable.Skeleton>,
		);
		const rowsOf = container.querySelectorAll('tbody tr');
		expect(rowsOf[0]?.classList.contains('h-14')).toBe(true);
		expect(rowsOf[1]?.classList.contains('h-14')).toBe(true);
	});
});

describe('DataTable grid clean-up', () => {
	it('cancels the timer of a focus that was leaving when the table goes', () => {
		const set = vi.spyOn(globalThis, 'setTimeout');
		const clear = vi.spyOn(globalThis, 'clearTimeout');
		const { unmount } = render(<Grid />);
		cell('A1').focus();
		set.mockClear();
		fireEvent.focusOut(cell('A1'));
		const timer = set.mock.results.at(-1)?.value;
		expect(timer).toBeDefined();
		unmount();
		expect(clear).toHaveBeenCalledWith(timer);
	});
});
