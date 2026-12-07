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

/**
 * The sort slot after a sortable label, always reserved so nothing moves: the direction arrow while the column is
 * the sort, else a both-ways hint shown on hover or keyboard focus (never on touch, which has no hover).
 */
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

/**
 * The header, a table of its own outside the sideways scroller (any overflow would be the box a sticky header sticks
 * in): the browser pins it at `top` of the page and the body's scroll carries it sideways. A click on a sortable
 * label asks for a sort; a header dragged onto another lands before it (the first column stays pinned).
 */
export const DataTableHead = ({ top = 'md:-top-8', onMove, className }: DataTableHeadProps) => {
	const { columns, sorting, onSorting } = useTableState();
	const pinnedRef = usePinnedRef();
	const [dragged, setDragged] = useState<string | null>(null);
	const [over, setOver] = useState<string | null>(null);
	const end = () => {
		setDragged(null);
		setOver(null);
	};
	return (
		<div
			ref={pinnedRef}
			// A scroll-state container: once stuck, the header draws the top border it hides (Chrome 133+; elsewhere none).
			className={cn('sticky z-10 shrink-0 overflow-hidden [container-type:scroll-state]', top, className)}
		>
			<TableShell columns={columns}>
				<thead>
					<tr>
						{columns.map((column, i) => {
							const Icon = column.icon;
							const direction = sorting?.id === column.id ? sorting.direction : undefined;
							// The first column is pinned; without `onMove` no header moves.
							const pinnedHead = i === 0 || !onMove;
							return (
								<th
									key={column.id}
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
									<button
										type="button"
										disabled={!column.sortable}
										onClick={() => onSorting?.(nextSorting(column, sorting))}
										className="group/sort flex w-full items-center gap-1.5 rounded-sm outline-none enabled:hover:text-foreground focus-visible:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-solid focus-visible:outline-ring/50"
									>
										<Icon className="size-3.5 shrink-0" />
										<span className="truncate">{column.label}</span>
										{column.sortable && <SortSlot direction={direction} />}
									</button>
								</th>
							);
						})}
					</tr>
				</thead>
			</TableShell>
		</div>
	);
};
