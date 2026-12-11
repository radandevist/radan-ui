// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { nextCell } from './data-table.grid';
import { DataTable, type DataTableColumn } from './data-table.web';

afterEach(cleanup);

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
			<DataTable columns={columns} navigation="grid">
				<DataTable.Table>
					<DataTable.Head />
					<DataTable.Body aria-label="Orders">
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

	it('keeps a tab stop when the list shrinks', async () => {
		render(<Grid />);
		cell('C2').focus();
		fireEvent.click(screen.getByRole('button', { name: 'shrink' }));
		await vi.waitFor(() => {
			expect(screen.getAllByRole('gridcell').filter((c) => c.tabIndex === 0)).toEqual([cell('A2')]);
		});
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
		const rowHeightOf = (rowHeight?: 44 | 56) => {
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
			const out = { style: tr.style.height, h12: tr.classList.contains('h-12') };
			unmount();
			return out;
		};
		expect(rowHeightOf()).toEqual({ style: '', h12: true });
		expect(rowHeightOf(56)).toEqual({ style: '56px', h12: false });
	});
});
