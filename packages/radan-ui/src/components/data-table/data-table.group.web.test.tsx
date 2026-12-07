// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';

import { DataTable, type DataTableColumn } from './data-table.web';

afterEach(cleanup);

const Icon = ({ className }: { className?: string }) => <svg className={className} />;
const columns: DataTableColumn[] = [
	{ id: 'id', width: 160, icon: Icon, label: 'ID', sortable: true },
	{ id: 'name', width: 200, icon: Icon, label: 'Name' },
	{ id: 'total', width: 130, icon: Icon, label: 'Total', sortable: true },
];

const Plain = () => (
	<DataTable columns={columns}>
		<DataTable.Table>
			<DataTable.Head />
			<DataTable.Footer totals={new Map()} />
			<DataTable.Body>
				<DataTable.Row>
					<DataTable.Cell>A-1</DataTable.Cell>
				</DataTable.Row>
			</DataTable.Body>
		</DataTable.Table>
	</DataTable>
);

const Groups = ({ open = true }: { open?: boolean }) => (
	<DataTable columns={columns}>
		<DataTable.Table>
			<DataTable.Body>
				<DataTable.Group open={open}>
					<DataTable.Group.Head aria-label="Sale V-1">
						<DataTable.Cell>V-1</DataTable.Cell>
						<DataTable.Cell>Ann</DataTable.Cell>
						<DataTable.Cell>60</DataTable.Cell>
					</DataTable.Group.Head>
					<DataTable.Group.Lines>
						<DataTable.Group.Line data-line="1">
							<DataTable.Cell>A-1</DataTable.Cell>
							<DataTable.Cell>one</DataTable.Cell>
							<DataTable.Cell>20</DataTable.Cell>
						</DataTable.Group.Line>
						<DataTable.Group.Line data-line="2">
							<DataTable.Cell>A-2</DataTable.Cell>
							<DataTable.Cell>two</DataTable.Cell>
							<DataTable.Cell>40</DataTable.Cell>
						</DataTable.Group.Line>
					</DataTable.Group.Lines>
				</DataTable.Group>
			</DataTable.Body>
		</DataTable.Table>
	</DataTable>
);

describe('DataTable.Group', () => {
	it('renders the head row, then one row per line, then the closing band', () => {
		render(<Groups />);
		const body = screen.getAllByRole('table')[0]!;
		const rows = [...body.querySelectorAll('tbody > tr')];
		// head, 2 lines, 7 px band, body spacer
		expect(rows).toHaveLength(5);
		expect(screen.getByRole('row', { name: 'Sale V-1' })).toBeTruthy();
		expect(rows[1]!.getAttribute('data-line')).toBe('1');
		expect(rows[3]!.getAttribute('aria-hidden')).toBe('true');
	});

	it('draws the inset: gutter on the first cell, closing margin on the last, corners on the group ends', () => {
		render(<Groups />);
		const block = (name: string) => screen.getByText(name).closest('div')!.className;
		expect(block('A-1')).toContain('ml-1.5');
		expect(block('A-1')).toContain('rounded-tl-card');
		expect(block('A-1')).not.toContain('rounded-bl-card');
		expect(block('20')).toContain('mr-1.5');
		expect(block('20')).toContain('rounded-tr-card');
		expect(block('two')).not.toContain('border-t');
		expect(block('A-2')).toContain('rounded-bl-card');
		expect(block('40')).toContain('rounded-br-card');
	});

	it('keeps the head row border while the lines are folded, and hides them from readers', () => {
		const { rerender } = render(<Groups />);
		expect(screen.getByRole('cell', { name: 'V-1' }).className).not.toMatch(/\bborder-b\b/);
		rerender(<Groups open={false} />);
		expect(screen.getByRole('cell', { name: 'V-1' }).className).toMatch(/\bborder-b\b/);
		const line = document.querySelector('[data-line="1"]');
		expect(line).toHaveProperty('hidden', true);
		expect(line?.hasAttribute('inert')).toBe(true);
	});

	it('closes the block with a Foot instead of the last line', () => {
		render(
			<DataTable columns={columns}>
				<DataTable.Table>
					<DataTable.Body>
						<DataTable.Group>
							<DataTable.Group.Head>
								<DataTable.Cell>V-1</DataTable.Cell>
							</DataTable.Group.Head>
							<DataTable.Group.Lines>
								<DataTable.Group.Line>
									<DataTable.Cell>only</DataTable.Cell>
								</DataTable.Group.Line>
								<DataTable.Group.Foot>
									<DataTable.Cell>
										<button type="button">Show 3 more</button>
									</DataTable.Cell>
									<DataTable.Cell />
									<DataTable.Cell />
								</DataTable.Group.Foot>
							</DataTable.Group.Lines>
						</DataTable.Group>
					</DataTable.Body>
				</DataTable.Table>
			</DataTable>,
		);
		expect(screen.getByText('only').closest('div')!.className).not.toContain('rounded-bl-card');
		const foot = screen.getByRole('button', { name: 'Show 3 more' }).closest('div')!.className;
		expect(foot).toContain('rounded-bl-card');
	});
});

describe('DataTable.Skeleton', () => {
	const skeleton = (
		<DataTable.Skeleton columns={columns} label="Chargement">
			<DataTable.Row>
				{columns.map((c) => (
					<DataTable.Cell key={c.id}>x</DataTable.Cell>
				))}
			</DataTable.Row>
		</DataTable.Skeleton>
	);

	it('is a busy region with a status line, bones hidden from readers', () => {
		const { container } = render(skeleton);
		expect(screen.getByRole('status').textContent).toBe('Chargement');
		expect(container.querySelector('[aria-busy]')).not.toBeNull();
		expect(container.querySelectorAll('[aria-hidden="true"]').length).toBeGreaterThan(0);
	});

	it('has the real frame, columns, header cells and totals cells', () => {
		const { container } = render(skeleton);
		const real = render(<Plain />).container;
		const frameOf = (root: HTMLElement) => root.querySelector('div.rounded-card')!.className;
		expect(frameOf(container)).toContain(frameOf(real).replace('data-scrolling:pointer-events-none', '').trim());
		const tables = container.querySelectorAll('table');
		expect(tables).toHaveLength(2);
		expect([...tables[0]!.querySelectorAll('col')].map((c) => c.style.width)).toEqual(['160px', '200px', '130px']);
		const heads = [...tables[0]!.querySelectorAll('th')];
		expect(heads).toHaveLength(3);
		// One bone per real element: the icon and the label of each header, one line per totals cell.
		expect(heads[0]!.querySelectorAll('.animate-pulse')).toHaveLength(2);
		expect(tables[1]!.querySelectorAll('td .animate-pulse')).toHaveLength(3);
		// The header cell is the real header cell's class (one source).
		const realHead = real.querySelector('th')!.className;
		expect(heads[1]!.className).toContain('h-10 truncate border-r border-b');
		expect(realHead).toContain('h-10 truncate border-r border-b');
	});

	it('renders on the server too (no browser global at render)', () => {
		expect(renderToStaticMarkup(skeleton)).toContain('Chargement');
		expect(renderToStaticMarkup(<Plain />)).toContain('A-1');
	});
});
