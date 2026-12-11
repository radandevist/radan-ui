import type { ComponentPropsWithoutRef, ComponentType, ReactNode } from 'react';

/** A decorative 24-viewBox stroke icon (Tabler, Lucide, an inline SVG): the table sizes it and hides it from readers. */
export type DataTableIcon = ComponentType<{ className?: string }>;

export type SortDirection = 'asc' | 'desc';

/** The one sorted column, or `null`. The rows come sorted from the caller: the table only reports clicks. */
export type DataTableSorting = { id: string; direction: SortDirection } | null;

/** One column, in display order. `label` is already translated. */
export type DataTableColumn = {
	id: string;
	/**
	 * Width in px (`table-layout: fixed`). Leave it out for a fluid column: it takes the width left over, never less than
	 * `FLUID_COLUMN_MIN` (160 px). The table's minimum width is the fixed widths plus that minimum per fluid column.
	 */
	width?: number;
	icon: DataTableIcon;
	label: ReactNode;
	/** A click on the header asks for a sort (`onSorting`). */
	sortable?: boolean;
	/** The direction a first click asks for (`asc` by default); then the other one, then none. */
	firstDirection?: SortDirection;
};

/** Which side renders: `table` (from md), `cards` (below md); unknown renders both, each hiding itself on the other side. */
export type DataTableView = 'table' | 'cards';

/** A row's height in px (a Tailwind step: 11, 12, 13 or 14): 48 unless the table says otherwise. */
export type DataTableRowHeight = 44 | 48 | 52 | 56;

export type DataTableProps = {
	columns: readonly DataTableColumn[];
	view?: DataTableView;
	/** The height of the plain rows and group heads, 48 by default. */
	rowHeight?: DataTableRowHeight;
	/**
	 * `'grid'` turns the table into an ARIA grid (name it with `aria-label` on `DataTable.Table`): one cell is the tab
	 * stop, the arrows, Home and End move between cells (Enter and the rest stay the row's own). Controls inside cells
	 * keep their place in the Tab order and their own arrows; the arrows reach the totals row too. Cells scroll clear of a
	 * 40 px pinned header and totals row; taller ones need `scroll-padding` on the page's scroller. Without it the table is
	 * a plain table.
	 */
	navigation?: 'grid';
	sorting?: DataTableSorting;
	onSorting?: (sorting: DataTableSorting) => void;
	children?: ReactNode;
};

export type DataTableCardsProps = ComponentPropsWithoutRef<'div'>;
export type DataTableTableProps = ComponentPropsWithoutRef<'div'>;

export type DataTableHeadProps = {
	/**
	 * Where the header pins in the page (a literal Tailwind class), `md:top-0` by default. A scrolling main with a top
	 * padding takes it back (ShopKartOS, 32 px: `md:-top-8`).
	 */
	top?: string;
	/** Header drag-and-drop: a header dropped on another lands before it (the first column stays pinned). Without it no header moves. */
	onMove?: (from: string, before: string) => void;
	className?: string;
};

export type DataTableBodyProps = { children?: ReactNode };
export type DataTableEmptyProps = { children?: ReactNode };

export type DataTableFooterProps = {
	/** The totals by column id, shown in the pinned row. */
	totals: ReadonlyMap<string, string>;
	/** Where the totals pin at the bottom of the page (a literal Tailwind class), `md:bottom-0` by default (ShopKartOS: `md:-bottom-8`). */
	bottom?: string;
	className?: string;
};

export type DataTableRowProps = ComponentPropsWithoutRef<'tr'>;
export type DataTableCellProps = ComponentPropsWithoutRef<'td'>;

/** A group: a head row on the table's columns, then its lines in an inset. `open: false` hides the lines. */
export type DataTableGroupProps = { open?: boolean; children?: ReactNode };
export type DataTableGroupHeadProps = ComponentPropsWithoutRef<'tr'>;
export type DataTableGroupLinesProps = { children?: ReactNode };
export type DataTableGroupLineProps = ComponentPropsWithoutRef<'tr'>;
export type DataTableGroupFootProps = ComponentPropsWithoutRef<'tr'>;

export type DataTableSkeletonProps = {
	/** The same columns as the real table: widths, header icons, the pinned first column. */
	columns: readonly DataTableColumn[];
	/** The same `rowHeight` as the real table, so the bones take the rows' place exactly. */
	rowHeight?: DataTableRowHeight;
	/** The announced "Loading…" text, translate it in the app. */
	label?: string;
	/** The rows' skeletons: `DataTable.Row` / `DataTable.Group` holding bones in their cells. */
	children?: ReactNode;
};
