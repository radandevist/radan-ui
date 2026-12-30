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

	it('keeps the arrow of a sorted column that cannot sort for the moment, announced as sorted, its button disabled', () => {
		render(<Plain sorting={{ id: 'name', direction: 'asc' }} />);
		const head = screen.getByRole('columnheader', { name: 'Name' });
		expect(head.getAttribute('aria-sort')).toBe('ascending');
		expect(within(head).getByRole('button')).toHaveProperty('disabled', true);
		// The icon and the arrow; an unsorted column that cannot sort has the icon only.
		expect(head.querySelectorAll('svg')).toHaveLength(2);
		expect(screen.getByRole('columnheader', { name: 'ID' }).querySelectorAll('svg')).toHaveLength(2);
		render(<Plain />);
		expect(screen.getAllByRole('columnheader', { name: 'Name' }).at(-1)?.querySelectorAll('svg')).toHaveLength(1);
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

// The slots a selectable table needs. Without them nothing changes: every test above runs on the same markup as before.
describe('DataTable slots', () => {
	const Selectable = ({ onSorting, onAll }: { onSorting?: () => void; onAll?: () => void }) => (
		<DataTable
			columns={columns.map((column) =>
				column.id === 'id'
					? { ...column, lead: <input type="checkbox" aria-label="Select all" onChange={onAll} /> }
					: column,
			)}
			onSorting={onSorting}
		>
			<DataTable.Table>
				<DataTable.Head />
			</DataTable.Table>
		</DataTable>
	);

	it('draws the lead before the sort button, never inside it: one named checkbox, two separate actions', () => {
		const onSorting = vi.fn<() => void>();
		const onAll = vi.fn<() => void>();
		render(<Selectable onSorting={onSorting} onAll={onAll} />);
		const checkbox = screen.getByRole('checkbox', { name: 'Select all' });
		const sort = screen.getByRole('button', { name: 'ID' });
		expect(checkbox.closest('button')).toBeNull();
		expect(sort.querySelector('input, button')).toBeNull();
		expect(checkbox.compareDocumentPosition(sort) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
		fireEvent.click(checkbox);
		expect(onAll).toHaveBeenCalledTimes(1);
		expect(onSorting).not.toHaveBeenCalled();
		fireEvent.click(sort);
		expect(onSorting).toHaveBeenCalledTimes(1);
		expect(onAll).toHaveBeenCalledTimes(1);
	});

	it('leaves the header cell of a column without a lead as it was: the button alone', () => {
		render(<Selectable />);
		const cell = screen.getByRole('columnheader', { name: 'Name' });
		expect([...cell.children].map((child) => child.tagName)).toEqual(['BUTTON']);
	});

	it('passes div props to the header and to the rows scroller, whose own scroll still carries the header', () => {
		const onScroll = vi.fn<() => void>();
		render(
			<DataTable columns={columns}>
				<DataTable.Table>
					<DataTable.Head data-testid="head" />
					<DataTable.Body data-testid="rows" className="overscroll-contain" onScroll={onScroll}>
						<DataTable.Row>
							<DataTable.Cell>A-1</DataTable.Cell>
						</DataTable.Row>
					</DataTable.Body>
				</DataTable.Table>
			</DataTable>,
		);
		const rows = screen.getByTestId('rows');
		expect(rows.className).toContain('overflow-x-auto');
		expect(rows.className).toContain('overscroll-contain');
		rows.scrollLeft = 60;
		fireEvent.scroll(rows);
		expect(onScroll).toHaveBeenCalledTimes(1);
		expect(screen.getByTestId('head').scrollLeft).toBe(60);
	});

	it('skeleton: totals row by default, none with totals={false}; className on the frame; a bone for the lead', () => {
		const lead = <input type="checkbox" aria-label="Select all" />;
		const { container, rerender } = render(<DataTable.Skeleton columns={columns} />);
		const frame = () => container.querySelector('[aria-busy]')!;
		expect(frame().querySelectorAll('table')).toHaveLength(2);
		expect(frame().querySelectorAll('th .animate-pulse')).toHaveLength(6);
		rerender(
			<DataTable.Skeleton
				columns={columns.map((column) => (column.id === 'id' ? { ...column, lead } : column))}
				totals={false}
				className="min-h-0"
			/>,
		);
		expect(frame().querySelectorAll('table')).toHaveLength(1);
		expect(frame().className).toContain('min-h-0');
		expect(frame().className).not.toContain('min-h-[320px]');
		expect(frame().querySelectorAll('th .animate-pulse')).toHaveLength(7);
		expect(screen.queryByRole('checkbox')).toBeNull();
	});
});

describe('DataTable footer', () => {
	it('takes the props of a div: a name makes it a group, a test id lands on it', () => {
		render(
			<DataTable columns={columns}>
				<DataTable.Table>
					<DataTable.Footer totals={totals} aria-label="Summary" data-testid="foot" />
				</DataTable.Table>
			</DataTable>,
		);
		const group = screen.getByRole('group', { name: 'Summary' });
		expect(group).toBe(screen.getByTestId('foot'));
		expect(group.hasAttribute('data-grid-foot')).toBe(true);
	});

	it('in a grid the name goes to the totals row group, where it is heard', () => {
		render(
			<DataTable columns={columns} navigation="grid">
				<DataTable.Table aria-label="Orders">
					<DataTable.Footer totals={totals} aria-label="Summary" />
				</DataTable.Table>
			</DataTable>,
		);
		expect(screen.queryByRole('group')).toBeNull();
		expect(screen.getByRole('rowgroup', { name: 'Summary' })).toBeTruthy();
	});

	it('has no role without a name', () => {
		render(<Plain />);
		expect(screen.queryByRole('group')).toBeNull();
	});
});

describe('DataTable edge scroll', () => {
	// jsdom has no layout: the scroller is 1000 px wide at 0, its pinned first cell ends at `pinned`.
	const setup = (pinned: number, reduced = false) => {
		vi.useFakeTimers();
		vi.stubGlobal('matchMedia', () => ({ matches: reduced }));
		vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
			const [left, right] = this.tagName === 'TD' ? [0, pinned] : [0, 1000];
			return { left, right, top: 0, bottom: 500, width: right - left, height: 500, x: left, y: 0, toJSON: () => ({}) };
		});
		render(<Plain />);
		const scroller = screen.getByRole('cell', { name: 'A-1' }).closest('div')!;
		const at = (clientX: number) => fireEvent.pointerMove(scroller, { clientX, pointerType: 'mouse' });
		return { scroller, at };
	};
	afterEach(() => {
		vi.useRealTimers();
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
	});

	it('scrolls while the pointer rests near the right edge, and stops when it leaves', () => {
		const { scroller, at } = setup(200);
		at(950);
		vi.advanceTimersByTime(160);
		expect(scroller.scrollLeft).toBeGreaterThan(0);
		at(500);
		const left = scroller.scrollLeft;
		vi.advanceTimersByTime(160);
		expect(scroller.scrollLeft).toBe(left);
	});

	it('has no left zone over the pinned first cell', () => {
		const { scroller, at } = setup(200);
		scroller.scrollLeft = 600;
		at(50);
		vi.advanceTimersByTime(160);
		expect(scroller.scrollLeft).toBe(600);
	});

	it('has its left zone right after the pinned cell, wide or narrow', () => {
		for (const pinned of [20, 300]) {
			const { scroller, at } = setup(pinned);
			scroller.scrollLeft = 600;
			at(pinned + 50);
			vi.advanceTimersByTime(160);
			expect(scroller.scrollLeft).toBeLessThan(600);
			cleanup();
			vi.restoreAllMocks();
		}
	});

	it('has no right zone over the pinned cell either', () => {
		const { scroller, at } = setup(950);
		at(980);
		vi.advanceTimersByTime(160);
		expect(scroller.scrollLeft).toBe(0);
	});

	it('stops at a sideways wheel and stays stopped until the pointer has left the zone; a vertical wheel does not stop it', () => {
		const { scroller, at } = setup(200);
		at(950);
		fireEvent.wheel(scroller, { deltaY: 40 });
		vi.advanceTimersByTime(160);
		expect(scroller.scrollLeft).toBeGreaterThan(0);
		fireEvent.wheel(scroller, { deltaX: -40 });
		const held = scroller.scrollLeft;
		at(960);
		vi.advanceTimersByTime(160);
		expect(scroller.scrollLeft).toBe(held);
		at(500);
		at(950);
		vi.advanceTimersByTime(160);
		expect(scroller.scrollLeft).toBeGreaterThan(held);
	});

	it('stops at shift+wheel (a sideways wheel that comes as deltaY)', () => {
		const { scroller, at } = setup(200);
		at(950);
		vi.advanceTimersByTime(48);
		fireEvent.wheel(scroller, { deltaY: -100, shiftKey: true });
		const held = scroller.scrollLeft;
		vi.advanceTimersByTime(160);
		expect(scroller.scrollLeft).toBe(held);
	});

	it('stops when the focus moves in it (a key), until the pointer has left', () => {
		const { scroller, at } = setup(200);
		at(950);
		vi.advanceTimersByTime(48);
		fireEvent.focusIn(scroller);
		const held = scroller.scrollLeft;
		at(952);
		vi.advanceTimersByTime(160);
		expect(scroller.scrollLeft).toBe(held);
	});

	it('does not start from a press that began elsewhere (a drag into the zone)', () => {
		const { scroller } = setup(200);
		fireEvent.pointerMove(scroller, { clientX: 950, pointerType: 'mouse', buttons: 1 });
		vi.advanceTimersByTime(160);
		expect(scroller.scrollLeft).toBe(0);
	});

	it('a leave sent while the page scrolls (the pointer has not moved) does not give the scroll back', () => {
		const { scroller, at } = setup(200);
		at(950);
		fireEvent.wheel(scroller, { deltaX: -40 });
		fireEvent.pointerLeave(scroller, { clientX: 950, clientY: 10, pointerType: 'mouse' });
		at(952);
		const held = scroller.scrollLeft;
		vi.advanceTimersByTime(160);
		expect(scroller.scrollLeft).toBe(held);
		fireEvent.pointerLeave(scroller, { clientX: 1200, clientY: 10, pointerType: 'mouse' });
		at(950);
		vi.advanceTimersByTime(160);
		expect(scroller.scrollLeft).toBeGreaterThan(held);
	});

	it('stops at a press (a click on a control, a drag, the scrollbar) until the pointer has left the zone', () => {
		const { scroller, at } = setup(200);
		at(950);
		vi.advanceTimersByTime(48);
		fireEvent.pointerDown(scroller, { clientX: 950, pointerType: 'mouse' });
		const held = scroller.scrollLeft;
		at(955);
		vi.advanceTimersByTime(160);
		expect(scroller.scrollLeft).toBe(held);
	});

	it('does nothing with reduced motion', () => {
		const { scroller, at } = setup(200, true);
		at(950);
		vi.advanceTimersByTime(160);
		expect(scroller.scrollLeft).toBe(0);
	});

	it('does nothing for a touch', () => {
		const { scroller } = setup(200);
		fireEvent.pointerMove(scroller, { clientX: 950, pointerType: 'touch' });
		vi.advanceTimersByTime(160);
		expect(scroller.scrollLeft).toBe(0);
	});
});
