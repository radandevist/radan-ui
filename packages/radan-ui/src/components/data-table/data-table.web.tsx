import { Children, isValidElement, useEffect, useRef, useState, type ReactNode } from 'react';

import { cn } from '../../lib/cn';
import { TableContext, useDataTableScroller, usePinnedRef, useTableState } from './data-table.context';
import type {
	DataTableBodyProps,
	DataTableCardsProps,
	DataTableEmptyProps,
	DataTableFooterProps,
	DataTableProps,
	DataTableTableProps,
} from './data-table.contract';
import { useGridNavigation } from './data-table.grid';
import { DataTableHead } from './data-table.head.web';
import { followScroll, useEdgeScroll, useNoHoverWhileScrolling } from './data-table.hooks';
import {
	DataTableCell,
	DataTableGroup,
	DataTableGroupFoot,
	DataTableGroupHead,
	DataTableGroupLine,
	DataTableGroupLines,
	DataTableRow,
	GRID_FOCUS,
} from './data-table.rows.web';
import { TableShell } from './data-table.shell.web';
import { DataTableSkeleton } from './data-table.skeleton.web';
import { footCell, frame } from './data-table.variants';

let warned = false;

/** The root holds what the parts share (columns, sort, scroller); it draws nothing itself. */
const DataTableRoot = ({
	columns,
	view,
	rowHeight,
	navigation,
	sorting = null,
	onSorting,
	children,
}: DataTableProps) => {
	const [scroller, setScroller] = useState<HTMLDivElement | null>(null);
	const pinned = useRef(new Set<HTMLElement>());
	return (
		<TableContext
			value={{
				columns,
				view,
				rowHeight,
				grid: navigation === 'grid',
				sorting,
				onSorting,
				scroller,
				setScroller,
				pinned,
			}}
		>
			{children}
		</TableContext>
	);
};

/** Below md, instead of the table: the caller's cards, or a `RecordList`. Hidden from md. */
const DataTableCards = ({ className, children, ...props }: DataTableCardsProps) => {
	const { view } = useTableState();
	if (view === 'table') {
		return null;
	}
	return (
		<div {...props} className={cn('md:hidden', className)}>
			{children}
		</div>
	);
};

/**
 * The table from md: it fills the height left (min 320 px) and the page scrolls it. Compose `Head`, `Footer` and `Body`
 * inside it. While the page scrolls the table ignores the pointer (no hover repaints). With `navigation="grid"` it is
 * the grid (head, rows and totals belong to it): name it with `aria-label`.
 */
const DataTableTable = ({ className, children, ...props }: DataTableTableProps) => {
	const { view, scroller, grid } = useTableState();
	const named = Boolean(props['aria-label'] ?? props['aria-labelledby']);
	useEffect(() => {
		if (grid && !named && !warned && process.env.NODE_ENV !== 'production') {
			warned = true;
			// oxlint-disable-next-line house/no-console-in-source -- a dev-only diagnostic: the library has no logger
			console.warn('[radan-ui] DataTable navigation="grid": give DataTable.Table an aria-label to name the grid.');
		}
	}, [grid, named]);
	// State, not a ref: the effect must run once the frame exists.
	const [box, setBox] = useState<HTMLDivElement | null>(null);
	useNoHoverWhileScrolling(box);
	useEdgeScroll(scroller);
	if (view === 'cards') {
		return null;
	}
	return (
		<div
			role={grid ? 'grid' : undefined}
			{...props}
			ref={setBox}
			className={cn(frame, 'data-scrolling:pointer-events-none', className)}
		>
			{children}
		</div>
	);
};

/**
 * The totals row, over every row of the list: a table of its own, pinned at the bottom of the page as the header is at
 * its top, and following the rows sideways. Shown after the rows (`order-last`) wherever it stands in the markup, so a
 * slow link streams it in at once, not after every row. In a grid the arrows reach it from the last row.
 */
const DataTableFooter = ({ totals, bottom = 'md:bottom-0', className, ...props }: DataTableFooterProps) => {
	// A name is only heard on a group; in a grid it goes to the footer's row group, where a name is allowed.
	const { 'aria-label': label, 'aria-labelledby': labelledBy, ...rest } = props;
	const named = label !== undefined || labelledBy !== undefined;
	const { columns, grid } = useTableState();
	const pinnedRef = usePinnedRef();
	return (
		<div
			role={!grid && named ? 'group' : undefined}
			aria-label={grid ? undefined : label}
			aria-labelledby={grid ? undefined : labelledBy}
			{...rest}
			ref={pinnedRef}
			data-grid-foot
			className={cn('sticky z-10 order-last shrink-0 overflow-hidden bg-background', bottom, className)}
		>
			<TableShell columns={columns}>
				<tbody
					role={grid ? 'rowgroup' : undefined}
					aria-label={grid ? label : undefined}
					aria-labelledby={grid ? labelledBy : undefined}
				>
					<tr role={grid ? 'row' : undefined} className="h-10 text-xs whitespace-nowrap text-muted-foreground">
						{columns.map((column) => (
							<td
								key={column.id}
								role={grid ? 'gridcell' : undefined}
								tabIndex={grid ? -1 : undefined}
								title={totals.get(column.id)}
								className={cn(footCell, grid && GRID_FOCUS)}
							>
								{totals.get(column.id)}
							</td>
						))}
					</tr>
				</tbody>
			</TableShell>
		</div>
	);
};

/** What an empty list shows instead of the rows, centred in the visible width (the scroller's), not the whole table. */
const DataTableEmpty = ({ children }: DataTableEmptyProps) => {
	const { columns, grid } = useTableState();
	return (
		<tr role={grid ? 'row' : undefined} data-grid-skip>
			<td role={grid ? 'gridcell' : undefined} colSpan={columns.length} className="p-0 whitespace-normal">
				<div className="sticky left-0 w-[100cqw]">{children}</div>
			</td>
		</tr>
	);
};

const isEmpty = (node: ReactNode) => isValidElement(node) && node.type === DataTableEmpty;

/**
 * The scrolling rows (`Row`s and `Group`s), then a spacer that takes the height left and carries the vertical lines.
 * Without rows the `Empty` child shows instead. Its scroll carries the pinned header and totals along.
 * Extra props land on the scroller.
 */
const DataTableBody = ({ className, onScroll, children, ...props }: DataTableBodyProps) => {
	const { columns, setScroller, pinned, grid, scroller } = useTableState();
	useGridNavigation(scroller, grid);
	const parts = Children.toArray(children);
	const rows = parts.filter((part) => !isEmpty(part));
	const empty = parts.find(isEmpty);
	return (
		<div
			{...props}
			ref={setScroller}
			className={cn('flex min-h-0 flex-1 flex-col overflow-x-auto [container-type:inline-size]', className)}
			onScroll={(e) => {
				followScroll(pinned.current, e.currentTarget.scrollLeft);
				onScroll?.(e);
			}}
		>
			{/* Full height only once the spacer is there: while the page streams in (a slow link), the rows that
			    arrived would share the height left and show stretched until the rest came. */}
			<TableShell columns={columns} className="[&:has(tr[data-spacer])]:flex-auto">
				<tbody role={grid ? 'rowgroup' : undefined}>
					{rows.length === 0 ? empty : rows}
					{/* One bordered cell per column. With rows, `h-full` claims the height itself: left over, the browser would
					    share it out over the auto-height rows. Empty, the empty state keeps its share. */}
					<tr aria-hidden="true" data-spacer data-grid-skip className={rows.length > 0 ? 'h-full' : undefined}>
						{columns.map((column) => (
							<td
								key={column.id}
								className={cn(
									'border-r border-border bg-background p-0 last:border-r-0',
									'first:sticky first:left-0 first:z-2',
								)}
							/>
						))}
					</tr>
				</tbody>
			</TableShell>
		</div>
	);
};

/** A list table from md, cards below (the caller's): `Table` frames `Head`, `Body` (`Row`s, `Group`s), `Footer`; `Empty`, `Skeleton`. */
export const DataTable = Object.assign(DataTableRoot, {
	Table: DataTableTable,
	Cards: DataTableCards,
	Head: DataTableHead,
	Body: DataTableBody,
	Empty: DataTableEmpty,
	Footer: DataTableFooter,
	Row: DataTableRow,
	Cell: DataTableCell,
	Group: Object.assign(DataTableGroup, {
		Head: DataTableGroupHead,
		Lines: DataTableGroupLines,
		Line: DataTableGroupLine,
		Foot: DataTableGroupFoot,
	}),
	Skeleton: DataTableSkeleton,
	useScroller: useDataTableScroller,
});

export type * from './data-table.contract';
