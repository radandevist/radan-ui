import { Children, isValidElement, use, type ReactNode } from 'react';

import { cn } from '../../lib/cn';
import { CellPositionContext, GroupContext, LinePlaceContext, RowContext, useTableState } from './data-table.context';
import type {
	DataTableCellProps,
	DataTableGroupFootProps,
	DataTableGroupHeadProps,
	DataTableGroupLineProps,
	DataTableGroupLinesProps,
	DataTableGroupProps,
	DataTableRowProps,
} from './data-table.contract';
import { footBlock, groupCell, lineBlock, lineCell, pinnedFirst, rowCell, rowHeights } from './data-table.variants';

// Hover paints every cell `bg-card` at once (the sticky first cell too; no fade, which repainted the row on every
// frame). A caller's `group/row` on the `tr` is what the cells follow.
const ROW_HOVER = 'group-hover/row:bg-card group-focus-visible/row:bg-card';

/** Focus drawn inside the cell (the scroller clips an outside outline), scrolled clear of the 40 px pinned rows. */
export const GRID_FOCUS =
	'scroll-my-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring/50';

/** A cell's place among its row's cells: a line's inset and a foot's closing block need it for gutter and corners. */
const Positioned = ({ children }: { children?: ReactNode }) => {
	const cells = Children.toArray(children);
	return cells.map((cell, index) => (
		// react-doctor-disable-next-line react-doctor/no-array-index-as-key -- `Children.toArray` already gave every element its own key; the index only keys a bare text, which has no identity
		<CellPositionContext key={isValidElement(cell) ? cell.key : index} value={{ index, count: cells.length }}>
			{cell}
		</CellPositionContext>
	));
};

/** One line of an inset: gutter on the first cell, closing margin on the last, outer corners on the group's ends. */
const insetClasses = (index: number, count: number, first: boolean, last: boolean) =>
	cn(
		index === 0 && 'ml-1.5 border-l pl-[23px]',
		index === count - 1 && 'mr-1.5',
		first && 'border-t',
		first && index === 0 && 'rounded-tl-card',
		first && index === count - 1 && 'rounded-tr-card',
		last && index === 0 && 'rounded-bl-card',
		last && index === count - 1 && 'rounded-br-card',
	);

/** One cell, dressed by its row's kind (row, group head, line, foot); the first is pinned left. `className` lands on the `td`. */
export const DataTableCell = ({ className, children, ...props }: DataTableCellProps) => {
	const row = use(RowContext);
	const { index, count } = use(CellPositionContext);
	const { grid } = useTableState();
	const cellProps = grid ? { role: 'gridcell', tabIndex: -1, ...props } : props;
	const cls = cn(grid && GRID_FOCUS, className);
	if (row.kind === 'line') {
		return (
			<td {...cellProps} className={cn(lineCell, pinnedFirst, cls)}>
				<div className={cn(lineBlock, ROW_HOVER, insetClasses(index, count, row.first, row.last))}>{children}</div>
			</td>
		);
	}
	if (row.kind === 'foot') {
		const first = index === 0;
		const last = index === count - 1;
		return (
			<td {...cellProps} className={cn(lineCell, 'first:sticky first:left-0 first:z-3', cls)}>
				<div
					className={cn(
						footBlock,
						first ? 'ml-1.5 flex items-center overflow-visible border-l px-1.5 rounded-bl-card' : 'overflow-hidden',
						last && 'mr-1.5 border-r rounded-br-card',
					)}
				>
					{children}
				</div>
			</td>
		);
	}
	const base = row.kind === 'head' ? cn(groupCell, !row.open && 'border-b') : cn(rowCell, ROW_HOVER);
	return (
		<td {...cellProps} className={cn(base, pinnedFirst, cls)}>
			{children}
		</td>
	);
};

/**
 * A plain row: 48 px, `group/row` so its cells follow the hover. Handlers and `tabIndex` come from the caller. In a
 * keyboard grid do not give the row a `tabIndex` (it would be a second tab stop, and arrows do nothing from the row),
 * and its key handlers get the `td` as `e.target`: do not guard on `e.target === e.currentTarget`.
 */
export const DataTableRow = ({ className, children, ...props }: DataTableRowProps) => {
	const { rowHeight = 48, grid } = useTableState();
	return (
		<tr role={grid ? 'row' : undefined} {...props} className={cn('group/row', rowHeights[rowHeight], className)}>
			{children}
		</tr>
	);
};

/** A group: its head row, then its lines in an inset, then the 7 px band that closes it. `open: false` folds the lines. */
export const DataTableGroup = ({ open = true, children }: DataTableGroupProps) => (
	<GroupContext value={{ open }}>{children}</GroupContext>
);

/** The group's own row on the table's columns, no bottom border while its lines show. */
const DataTableGroupHead = ({ className, children, ...props }: DataTableGroupHeadProps) => {
	const { open } = use(GroupContext);
	const { rowHeight = 48, grid } = useTableState();
	return (
		<RowContext value={{ kind: 'head', open }}>
			<tr role={grid ? 'row' : undefined} {...props} className={cn(rowHeights[rowHeight], className)}>
				{children}
			</tr>
		</RowContext>
	);
};

/** One line of the inset as a real row (`Positioned` gives each cell its index for the gutter). */
const DataTableGroupLine = ({ className, children, ...props }: DataTableGroupLineProps) => {
	const { open } = use(GroupContext);
	const { grid } = useTableState();
	const place = use(LinePlaceContext);
	return (
		<RowContext value={{ kind: 'line', ...place }}>
			<tr role={grid ? 'row' : undefined} {...props} hidden={!open} inert={!open} className={className}>
				<Positioned>{children}</Positioned>
			</tr>
		</RowContext>
	);
};

/** The closing row of a group (a "show more" row): its first cell is pinned and may hold a button. */
const DataTableGroupFoot = ({ className, children, ...props }: DataTableGroupFootProps) => {
	const { open } = use(GroupContext);
	const { grid } = useTableState();
	return (
		<RowContext value={{ kind: 'foot' }}>
			<tr role={grid ? 'row' : undefined} {...props} hidden={!open} inert={!open} className={className}>
				<Positioned>{children}</Positioned>
			</tr>
		</RowContext>
	);
};

/** The 7 px band that closes a group, built column by column so the block never needs a `colspan`. */
const GroupSpacer = () => {
	const { columns } = useTableState();
	const { open } = use(GroupContext);
	return (
		<tr aria-hidden="true" hidden={!open}>
			{columns.map((column) => (
				<td key={column.id} className="bg-card p-0">
					<div className="h-[7px] border-b border-border" />
				</td>
			))}
		</tr>
	);
};

const isFoot = (part: ReactNode) => isValidElement(part) && part.type === DataTableGroupFoot;

/** The group's lines: each knows if it is first or last of the inset; a `Foot` closes it; the band follows. */
const DataTableGroupLines = ({ children }: DataTableGroupLinesProps) => {
	const parts = Children.toArray(children);
	const lines = parts.filter((part) => !isFoot(part));
	const hasFoot = lines.length < parts.length;
	return (
		<>
			{lines.map((line, i) => (
				<LinePlaceContext
					// react-doctor-disable-next-line react-doctor/no-array-index-as-key -- `Children.toArray` already gave every element its own key; the index only keys a bare text, which has no identity
					key={isValidElement(line) ? line.key : i}
					value={{ first: i === 0, last: !hasFoot && i === lines.length - 1 }}
				>
					{line}
				</LinePlaceContext>
			))}
			{parts.filter(isFoot)}
			<GroupSpacer />
		</>
	);
};

export { DataTableGroupFoot, DataTableGroupHead, DataTableGroupLine, DataTableGroupLines };
