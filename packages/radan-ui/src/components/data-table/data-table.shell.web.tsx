import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import { cn } from '../../lib/cn';
import { useTableState } from './data-table.context';
import type { DataTableColumn } from './data-table.contract';
import { table } from './data-table.variants';

/** What a fluid column (no `width`) keeps at least, in px. */
export const FLUID_COLUMN_MIN = 160;

/** The fixed widths plus a minimum per fluid column: the table never gets narrower than its columns. */
export const minWidthOf = (columns: readonly DataTableColumn[]) => {
	let total = 0;
	for (const column of columns) {
		total += column.width ?? FLUID_COLUMN_MIN;
	}
	return total;
};

/** A `<table>` on the columns' widths (head, body, totals: three of them, aligned); presentational in a grid. */
export const TableShell = ({
	columns,
	className,
	children,
	...props
}: {
	columns: readonly DataTableColumn[];
	className?: string;
	children?: ReactNode;
} & Omit<ComponentPropsWithoutRef<'table'>, 'className' | 'children' | 'style' | 'role'>) => {
	const { grid } = useTableState();
	return (
		<table
			{...props}
			role={grid ? 'presentation' : undefined}
			className={cn(table, className)}
			style={{ minWidth: minWidthOf(columns) }}
		>
			<colgroup>
				{columns.map((column) => (
					<col key={column.id} style={column.width === undefined ? undefined : { width: column.width }} />
				))}
			</colgroup>
			{children}
		</table>
	);
};
