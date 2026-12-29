import { useState } from 'react';

import { cn } from '../../lib/cn';
import { usePinnedRef, useTableState } from './data-table.context';
import type { DataTableColumn, DataTableHeadProps, DataTableSorting, SortDirection } from './data-table.contract';
import { TableShell } from './data-table.shell.web';
import { headCell } from './data-table.variants';

const ARIA_SORT = { asc: 'ascending', desc: 'descending' } as const;
const OTHER: Record<SortDirection, SortDirection> = { asc: 'desc', desc: 'asc' };

const Arrow = ({ direction }: { direction: SortDirection }) => (
	<svg
		aria-hidden="true"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={2}
		strokeLinecap="round"
		strokeLinejoin="round"
		className="size-3.5 shrink-0 text-foreground"
	>
		<path d={direction === 'asc' ? 'M12 5l0 14M18 11l-6 -6l-6 6' : 'M12 5l0 14M18 13l-6 6l-6 -6'} />
	</svg>
);

/** The sort slot after a sortable label, always reserved: the direction arrow, else a hover/focus hint. A column sorted but not sortable for the moment keeps its arrow. */
const SortSlot = ({ direction }: { direction: SortDirection | undefined }) =>
	direction ? (
		<Arrow direction={direction} />
	) : (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth={2}
			strokeLinecap="round"
			strokeLinejoin="round"
			className="size-3.5 shrink-0 opacity-0 transition-opacity group-hover/sort:opacity-100 group-focus-visible/sort:opacity-100"
		>
			<path d="M3 9l4 -4l4 4m-4 -4v14M21 15l-4 4l-4 -4m4 4v-14" />
		</svg>
	);

/** The click cycle: the column's first direction, the other one, then none. */
const nextSorting = (column: DataTableColumn, sorting: DataTableSorting): DataTableSorting => {
	const first = column.firstDirection ?? 'asc';
	if (sorting?.id !== column.id) {
		return { id: column.id, direction: first };
	}
	return sorting.direction === first ? { id: column.id, direction: OTHER[first] } : null;
};

/** The header: a table outside the scroller, pinned at `top` of the page, carried sideways by the body's scroll. Sortable labels ask for sorts; headers drag before another. */
export const DataTableHead = ({ top = 'md:top-0', onMove, className, ...props }: DataTableHeadProps) => {
	const { columns, sorting, onSorting, grid } = useTableState();
	const pinnedRef = usePinnedRef();
	const [dragged, setDragged] = useState<string | null>(null);
	const [over, setOver] = useState<string | null>(null);
	const end = () => {
		setDragged(null);
		setOver(null);
	};
	return (
		<div
			{...props}
			ref={pinnedRef}
			// A scroll-state container: once stuck, the header draws the top border it hides (Chrome 133+; elsewhere none).
			className={cn('sticky z-10 shrink-0 overflow-hidden [container-type:scroll-state]', top, className)}
		>
			<TableShell columns={columns}>
				<thead role={grid ? 'rowgroup' : undefined}>
					<tr role={grid ? 'row' : undefined}>
						{columns.map((column, i) => {
							const Icon = column.icon;
							const direction = sorting?.id === column.id ? sorting.direction : undefined;
							// The first column is pinned; without `onMove` no header moves.
							const pinnedHead = i === 0 || !onMove;
							const sort = (
								<button
									type="button"
									disabled={!column.sortable}
									onClick={() => onSorting?.(nextSorting(column, sorting))}
									className="group/sort flex w-full min-w-0 items-center gap-1.5 rounded-sm outline-none enabled:hover:text-foreground focus-visible:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-solid focus-visible:outline-ring/50"
								>
									<Icon className="size-3.5 shrink-0" />
									<span className="truncate">{column.label}</span>
									{(column.sortable || direction) && <SortSlot direction={direction} />}
								</button>
							);
							return (
								<th
									key={column.id}
									role={grid ? 'columnheader' : undefined}
									aria-sort={direction ? ARIA_SORT[direction] : undefined}
									draggable={!pinnedHead}
									onDragStart={(e) => {
										e.dataTransfer.effectAllowed = 'move';
										e.dataTransfer.setData('text/plain', column.id);
										setDragged(column.id);
									}}
									onDragOver={(e) => {
										if (dragged && !pinnedHead) {
											e.preventDefault();
											setOver(column.id);
										}
									}}
									onDrop={() => {
										if (dragged && !pinnedHead) {
											onMove?.(dragged, column.id);
										}
										end();
									}}
									onDragEnd={end}
									className={cn(
										headCell,
										'text-muted-foreground [@container_scroll-state(stuck:top)]:shadow-[inset_0_1px_0_var(--radan-ui-border)]',
										i === 0 && 'left-0 z-4',
										over === column.id && dragged !== column.id && 'shadow-[inset_2px_0_0_var(--radan-ui-primary)]',
										dragged === column.id && 'opacity-50',
									)}
								>
									{column.lead ? (
										<div className="flex items-center gap-2">
											<span className="flex shrink-0 items-center">{column.lead}</span>
											{sort}
										</div>
									) : (
										sort
									)}
								</th>
							);
						})}
					</tr>
				</thead>
			</TableShell>
		</div>
	);
};
