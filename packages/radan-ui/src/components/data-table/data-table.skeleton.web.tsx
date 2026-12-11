import { useRef } from 'react';

import { cn } from '../../lib/cn';
import { BoneLine } from '../bone-line/bone-line.web';
import { BoneRegion } from '../bone-region/bone-region.web';
import { Bone } from '../bone/bone.web';
import { TableContext, type TableState } from './data-table.context';
import type { DataTableSkeletonProps } from './data-table.contract';
import { TableShell } from './data-table.shell.web';
import { footCell, frame, headCell } from './data-table.variants';

// A text line in its real 16 px line box (`text-xs`), the bone at the glyph height centred inside it.
const XsLine = ({ width }: { width: string }) => (
	<div className="flex h-4 items-center">
		<BoneLine size="xs" width={width} />
	</div>
);

const noop = () => undefined;

/**
 * The table while it loads: the real frame, columns (px widths, header icons, pinned first cell) and totals row, one
 * bone per real element. The rows are the caller's `children`: `DataTable.Row` / `DataTable.Group` (the same parts as
 * the real table, so the same geometry) holding bones in their cells. The cards below md are the caller's own
 * skeletons, beside this one.
 */
export const DataTableSkeleton = ({ columns, rowHeight, label, children }: DataTableSkeletonProps) => {
	const pinned = useRef(new Set<HTMLElement>());
	const state: TableState = {
		columns,
		view: 'table',
		rowHeight,
		grid: false,
		sorting: null,
		onSorting: undefined,
		scroller: null,
		setScroller: noop,
		pinned,
	};
	return (
		<TableContext value={state}>
			<BoneRegion label={label} className={cn(frame, 'gap-0')}>
				<div className="min-h-0 flex-1 overflow-x-auto">
					<TableShell columns={columns}>
						<thead>
							<tr>
								{columns.map((column, i) => (
									<th key={column.id} className={cn(headCell, i === 0 && 'left-0 z-4')}>
										<span className="flex items-center gap-1.5">
											<Bone className="size-3.5 shrink-0 rounded-sm" />
											<XsLine width="w-16" />
										</span>
									</th>
								))}
							</tr>
						</thead>
						<tbody>{children}</tbody>
					</TableShell>
				</div>
				<div className="shrink-0 overflow-hidden bg-background">
					<TableShell columns={columns}>
						<tbody>
							<tr className="h-10">
								{columns.map((column) => (
									<td key={column.id} className={footCell}>
										<XsLine width="w-16" />
									</td>
								))}
							</tr>
						</tbody>
					</TableShell>
				</div>
			</BoneRegion>
		</TableContext>
	);
};
