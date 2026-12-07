import type { ReactNode } from 'react';

import { cn } from '../../lib/cn';
import type { DataTableColumn } from './data-table.contract';
import { table } from './data-table.variants';

/** The sum of the column widths: the table never gets narrower than its columns. */
export const minWidthOf = (columns: readonly DataTableColumn[]) => {
	let total = 0;
	for (const column of columns) {
		total += column.width;
	}
	return total;
};

/** A `<table>` on the columns' widths: the head, the body and the totals are three of them, so they line up. */
export const TableShell = ({
	columns,
	className,
	children,
}: {
	columns: readonly DataTableColumn[];
	className?: string;
	children?: ReactNode;
}) => (
	<table className={cn(table, className)} style={{ minWidth: minWidthOf(columns) }}>
		<colgroup>
			{columns.map((column) => (
				<col key={column.id} style={{ width: column.width }} />
			))}
		</colgroup>
		{children}
	</table>
);
