// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { DataTable, type DataTableColumn, type DataTableSorting } from './data-table.web';

afterEach(cleanup);

const Icon = ({ className }: { className?: string }) => <svg data-testid="icon" className={className} />;
const columns: DataTableColumn[] = [
	{ id: 'id', width: 160, icon: Icon, label: 'ID', sortable: true },
	{ id: 'name', width: 200, icon: Icon, label: 'Name' },
	{ id: 'total', width: 130, icon: Icon, label: 'Total', sortable: true, firstDirection: 'desc' },
];
const totals = new Map([
	['id', '3 rows'],
	['total', '90'],
]);

const Plain = ({
	sorting,
	onSorting,
	rows = ['A-1', 'A-2'],
}: {
	sorting?: DataTableSorting;
	onSorting?: (s: DataTableSorting) => void;
	rows?: string[];
}) => (
	<DataTable columns={columns} sorting={sorting} onSorting={onSorting}>
		<DataTable.Table>
			<DataTable.Head />
			<DataTable.Footer totals={totals} />
			<DataTable.Body>
				{rows.map((id) => (
					<DataTable.Row key={id}>
						<DataTable.Cell>{id}</DataTable.Cell>
						<DataTable.Cell>name {id}</DataTable.Cell>
						<DataTable.Cell>10</DataTable.Cell>
					</DataTable.Row>
				))}
				<DataTable.Empty>Nothing here</DataTable.Empty>
			</DataTable.Body>
		</DataTable.Table>
		<DataTable.Cards>cards view</DataTable.Cards>
	</DataTable>
);

describe('DataTable', () => {
	it('renders a table with column headers, rows and cells', () => {
		render(<Plain />);
		expect(screen.getAllByRole('table')).toHaveLength(3);
		expect(screen.getAllByRole('columnheader').map((h) => h.textContent)).toEqual(['ID', 'Name', 'Total']);
		expect(screen.getByRole('cell', { name: 'name A-2' })).toBeTruthy();
		// head + 2 rows + spacer + totals
		expect(screen.getAllByRole('row').length).toBeGreaterThanOrEqual(4);
	});

	it('gives every column its width in a colgroup and the table their sum as min-width', () => {
		const { container } = render(<Plain />);
		const first = container.querySelector('table')!;
		expect([...first.querySelectorAll('col')].map((c) => c.style.width)).toEqual(['160px', '200px', '130px']);
		expect(first.style.minWidth).toBe('490px');
	});

	it('pins the first cell of every row left and the header and totals around the scroller', () => {
		render(<Plain />);
		const cell = screen.getByRole('cell', { name: 'A-1' });
		expect(cell.className).toContain('first:sticky');
		expect(cell.className).toContain('first:left-0');
		expect(screen.getByRole('columnheader', { name: 'ID' }).className).toContain('left-0');
	});

	it('aligns a header that mounts, or a body that is replaced, with the scroll', () => {
		const table = (headKey: string, bodyKey: string) => (
			<DataTable columns={columns}>
				<DataTable.Table>
					<DataTable.Head key={headKey} />
					<DataTable.Body key={bodyKey}>
						<DataTable.Row>
							<DataTable.Cell>A-1</DataTable.Cell>
						</DataTable.Row>
					</DataTable.Body>
				</DataTable.Table>
			</DataTable>
		);
		const { rerender } = render(table('h1', 'b1'));
		const box = () => screen.getByRole('columnheader', { name: 'ID' }).closest('div')!;
		const scroller = () => screen.getByRole('cell', { name: 'A-1' }).closest('div')!;
		scroller().scrollLeft = 120;
		fireEvent.scroll(scroller());
		expect(box().scrollLeft).toBe(120);
		rerender(table('h2', 'b1'));
		expect(box().scrollLeft).toBe(120);
		rerender(table('h2', 'b2'));
		expect(scroller().scrollLeft).toBe(0);
		expect(box().scrollLeft).toBe(0);
	});

	it('carries the body and the totals along when the header itself scrolls', () => {
		render(<Plain />);
		const head = screen.getByRole('columnheader', { name: 'ID' }).closest('div')!;
		const body = screen.getByRole('cell', { name: 'A-1' }).closest('div')!;
		const foot = screen.getByText('3 rows').closest('.overflow-hidden')!;
		head.scrollLeft = 80;
		fireEvent.scroll(head);
		expect(body.scrollLeft).toBe(80);
		fireEvent.scroll(body);
		expect(foot.scrollLeft).toBe(80);
	});

	it('does not move the body back on the late scroll event of a header the body itself moved', () => {
		render(<Plain />);
		const head = screen.getByRole('columnheader', { name: 'ID' }).closest('div')!;
		const body = screen.getByRole('cell', { name: 'A-1' }).closest('div')!;
		body.scrollLeft = 100;
		fireEvent.scroll(body);
		body.scrollLeft = 200;
		fireEvent.scroll(head);
		expect(body.scrollLeft).toBe(200);
	});

	it('shows the totals row by column id, empty where a column has none', () => {
		render(<Plain />);
		expect(screen.getByText('3 rows').getAttribute('title')).toBe('3 rows');
		expect(screen.getByText('90')).toBeTruthy();
	});

	it('shows the Empty child only without rows', () => {
		const { rerender } = render(<Plain />);
		expect(screen.queryByText('Nothing here')).toBeNull();
		rerender(<Plain rows={[]} />);
		expect(screen.getByText('Nothing here')).toBeTruthy();
	});

	it('renders both sides while the view is unknown, one side when it is known', () => {
		const { rerender } = render(<Plain />);
		expect(screen.getByText('cards view').className).toContain('md:hidden');
		expect(screen.getAllByRole('table').length).toBeGreaterThan(0);
		const known = (view: 'table' | 'cards') => (
			<DataTable columns={columns} view={view}>
				<DataTable.Table>
					<DataTable.Body />
				</DataTable.Table>
				<DataTable.Cards>cards view</DataTable.Cards>
			</DataTable>
		);
		rerender(known('table'));
		expect(screen.queryByText('cards view')).toBeNull();
		expect(screen.getAllByRole('table').length).toBeGreaterThan(0);
		rerender(known('cards'));
		expect(screen.getByText('cards view')).toBeTruthy();
		expect(screen.queryAllByRole('table')).toHaveLength(0);
	});

	it('throws when a part is used outside DataTable', () => {
		const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
		expect(() => render(<DataTable.Head />)).toThrow(/inside <DataTable>/);
		error.mockRestore();
	});
});

describe('DataTable sorting', () => {
	it('marks the sorted header with aria-sort and the others with none', () => {
		render(<Plain sorting={{ id: 'total', direction: 'desc' }} />);
		expect(screen.getByRole('columnheader', { name: 'Total' }).getAttribute('aria-sort')).toBe('descending');
		expect(screen.getByRole('columnheader', { name: 'ID' }).getAttribute('aria-sort')).toBeNull();
	});

	it('disables the button of a column that cannot sort', () => {
		render(<Plain />);
		const button = (name: string) => within(screen.getByRole('columnheader', { name })).getByRole('button');
		expect(button('Name')).toHaveProperty('disabled', true);
		expect(button('ID')).toHaveProperty('disabled', false);
	});

	it('cycles first direction, the other one, then none (the caller owns the state)', () => {
		const seen: DataTableSorting[] = [];
		const Controlled = () => {
			const [sorting, setSorting] = useState<DataTableSorting>(null);
			return (
				<Plain
					sorting={sorting}
					onSorting={(next) => {
						seen.push(next);
						setSorting(next);
					}}
				/>
			);
		};
		render(<Controlled />);
		const id = () => within(screen.getByRole('columnheader', { name: 'ID' })).getByRole('button');
		fireEvent.click(id());
		fireEvent.click(id());
		fireEvent.click(id());
		expect(seen).toEqual([{ id: 'id', direction: 'asc' }, { id: 'id', direction: 'desc' }, null]);
		// A column that sorts descending first.
		const total = () => within(screen.getByRole('columnheader', { name: 'Total' })).getByRole('button');
		fireEvent.click(total());
		expect(seen.at(-1)).toEqual({ id: 'total', direction: 'desc' });
		expect(screen.getByRole('columnheader', { name: 'Total' }).getAttribute('aria-sort')).toBe('descending');
	});

	it('moves a header before another when dragged, never the first column', () => {
		const onMove = vi.fn<(from: string, before: string) => void>();
		render(
			<DataTable columns={columns}>
				<DataTable.Table>
					<DataTable.Head onMove={onMove} />
				</DataTable.Table>
			</DataTable>,
		);
		const [id, name, total] = screen.getAllByRole('columnheader');
		expect(id!.getAttribute('draggable')).toBe('false');
		const data = { effectAllowed: '', setData: vi.fn<(type: string, value: string) => void>() };
		fireEvent.dragStart(total!, { dataTransfer: data });
		fireEvent.dragOver(name!, { dataTransfer: data });
		fireEvent.drop(name!, { dataTransfer: data });
		expect(onMove).toHaveBeenCalledWith('total', 'name');
		fireEvent.dragStart(total!, { dataTransfer: data });
		fireEvent.drop(id!, { dataTransfer: data });
		expect(onMove).toHaveBeenCalledTimes(1);
	});

	it('moves no header without onMove', () => {
		render(<Plain />);
		for (const header of screen.getAllByRole('columnheader')) {
			expect(header.getAttribute('draggable')).toBe('false');
		}
	});
});
