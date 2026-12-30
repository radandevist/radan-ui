import type { ComponentPropsWithoutRef, ComponentType, ReactNode } from 'react';

/** A decorative 24-viewBox stroke icon (Tabler, Lucide, an inline SVG): the table sizes it and hides it from readers. */
export type DataTableIcon = ComponentType<{ className?: string }>;

export type SortDirection = 'asc' | 'desc';

/** The one sorted column, or `null`. The rows come sorted from the caller: the table only reports clicks. */
export type DataTableSorting = { id: string; direction: SortDirection } | null;

/** One column, in display order. `label` is already translated. */
export type DataTableColumn = {
	/** What the table reports for this column: the sort, a header move, the totals. Unique in the table. */
	id: string;
	/**
	 * Width in px (`table-layout: fixed`). Leave it out for a fluid column: it takes the width left over, never less than
	 * `FLUID_COLUMN_MIN` (160 px). The table's minimum width is the fixed widths plus that minimum per fluid column.
	 */
	width?: number;
	/** The icon of the header. */
	icon: DataTableIcon;
	/** The header text, already translated. */
	label: ReactNode;
	/**
	 * A control of the header, drawn before the icon and outside the sort button: a "select all" checkbox. Give it its own
	 * accessible name. `DataTable.Skeleton` draws a 16 px bone in its place.
	 */
	lead?: ReactNode;
	/** A click on the header asks for a sort (`onSorting`). */
	sortable?: boolean;
	/**
	 * The direction a first click asks for, then the other one, then none.
	 * @default 'asc'
	 */
	firstDirection?: SortDirection;
};

/** Which side renders: `table` (from md), `cards` (below md); unknown renders both, each hiding itself on the other side. */
export type DataTableView = 'table' | 'cards';

/** A row's height in px (a Tailwind step: 11, 12, 13 or 14): 48 unless the table says otherwise. */
export type DataTableRowHeight = 44 | 48 | 52 | 56;

/**
 * A list table from md, and the caller's cards below. The root draws nothing: it holds what the parts share (columns,
 * sort). `DataTable.Table` frames `Head`, `Body` and `Footer`; `DataTable.Cards` is the phone view.
 *
 * HARD rule, owner decision 25/12/2026 (docs/rules/table-scroll.md): the page scrolls up and down, never the table. Leave
 * every box between the page's scroller and the table free to grow, and check the page with `tableScrollProblems`
 * (`@radandevist/radan-ui/qa`).
 */
export type DataTableProps = {
	/** The columns, in display order. The header, the rows' cells and the totals follow them. */
	columns: readonly DataTableColumn[];
	/** Which side renders. Leave it out to render both: each hides itself on the other side. */
	view?: DataTableView;
	/**
	 * The height of the plain rows and group heads, in px.
	 * @default 48
	 */
	rowHeight?: DataTableRowHeight;
	/**
	 * `'grid'` turns the table into an ARIA grid (name it with `aria-label` on `DataTable.Table`): one cell is the tab
	 * stop, the arrows, Home and End move between cells (Enter and the rest stay the row's own). Controls inside cells
	 * keep their place in the Tab order and their own arrows; the arrows reach the totals row too. Cells scroll clear of a
	 * 40 px pinned header and totals row; taller ones need `scroll-padding` on the page's scroller. Without it the table is
	 * a plain table.
	 */
	navigation?: 'grid';
	/**
	 * The sorted column, or `null`. The rows come sorted from you: the table only reports clicks.
	 * @default null
	 */
	sorting?: DataTableSorting;
	/** Called with the new sort when a sortable header is clicked. */
	onSorting?: (sorting: DataTableSorting) => void;
	/** `DataTable.Table` and `DataTable.Cards`. */
	children?: ReactNode;
};

/**
 * What the table shows below md, instead of the table: your cards, or a `RecordList`. Hidden from md. Every prop of a `div` passes through.
 */
export type DataTableCardsProps = ComponentPropsWithoutRef<'div'>;
/**
 * The table, from md. It fills the height left (at least 320 px) and the page scrolls it. Compose `DataTable.Head`,
 * `DataTable.Footer` and `DataTable.Body` inside it. Every prop of a `div` passes through: name a grid with `aria-label`.
 */
export type DataTableTableProps = ComponentPropsWithoutRef<'div'>;

/** The header row: one cell per column, with its icon, its label and the sort. It pins at the top of the page. Every other prop of a `div` passes through. */
export type DataTableHeadProps = {
	/**
	 * Where the header pins in the page (a literal Tailwind class). A scrolling main with a top padding takes it back (ShopKartOS, 32 px: `md:-top-8`).
	 * @default 'md:top-0'
	 */
	top?: string;
	/** Header drag-and-drop: a header dropped on another lands before it (the first column stays pinned). Without it no header moves. */
	onMove?: (from: string, before: string) => void;
	/** Extra classes. */
	className?: string;
} & Omit<ComponentPropsWithoutRef<'div'>, 'className' | 'children'>;

/**
 * The scrolling rows (`DataTable.Row`s and `DataTable.Group`s). Without rows its `DataTable.Empty` child shows instead.
 * Every prop of a `div` passes through to the box that scrolls the rows sideways: a `data-testid`, an `onScroll`.
 */
export type DataTableBodyProps = {
	/** The rows and groups, or one `DataTable.Empty`. */
	children?: ReactNode;
} & Omit<ComponentPropsWithoutRef<'div'>, 'children'>;
/** What an empty list shows instead of the rows, centred in the visible width. */
export type DataTableEmptyProps = {
	/** The empty state: an `EmptyState`, for example. */
	children?: ReactNode;
};

/** The totals row: a table of its own, pinned at the bottom of the page and following the rows sideways. Every other prop of a `div` passes through: `aria-label` names it (a group). */
export type DataTableFooterProps = {
	/** The totals by column id, shown in the pinned row. */
	totals: ReadonlyMap<string, string>;
	/**
	 * Where the totals pin at the bottom of the page (a literal Tailwind class). ShopKartOS: `md:-bottom-8`.
	 * @default 'md:bottom-0'
	 */
	bottom?: string;
	/** Extra classes. */
	className?: string;
} & Omit<ComponentPropsWithoutRef<'div'>, 'className' | 'children'>;

/** One row: a `tr` with one `DataTable.Cell` per column. Every prop of a `tr` passes through. */
export type DataTableRowProps = ComponentPropsWithoutRef<'tr'>;
/** One cell of a row, in the order of the columns. Every prop of a `td` passes through. */
export type DataTableCellProps = ComponentPropsWithoutRef<'td'>;

/** A group of rows: a head row on the table's columns, then its lines in an inset. */
export type DataTableGroupProps = {
	/**
	 * `false` hides the lines.
	 * @default true
	 */
	open?: boolean;
	/** `DataTable.Group.Head`, `DataTable.Group.Lines` and, if you need it, `DataTable.Group.Foot`. */
	children?: ReactNode;
};
/** The head row of a group, on the table's columns. Every prop of a `tr` passes through. */
export type DataTableGroupHeadProps = ComponentPropsWithoutRef<'tr'>;
/** The inset that holds the lines of a group. Hidden when the group is closed. */
export type DataTableGroupLinesProps = {
	/** The `DataTable.Group.Line`s. */
	children?: ReactNode;
};
/** One line of a group: a `tr` with one `DataTable.Cell` per column. Every prop of a `tr` passes through. */
export type DataTableGroupLineProps = ComponentPropsWithoutRef<'tr'>;
/** The last row of a group: a total, an action. Every prop of a `tr` passes through. */
export type DataTableGroupFootProps = ComponentPropsWithoutRef<'tr'>;

/** The skeleton of the table: a loading region on the real columns. Its rows are `DataTable.Row`s and `DataTable.Group`s holding bones. */
export type DataTableSkeletonProps = {
	/** The same columns as the real table: widths, header icons and leads, the pinned first column. */
	columns: readonly DataTableColumn[];
	/**
	 * The same `rowHeight` as the real table, so the bones take the rows' place exactly.
	 * @default 48
	 */
	rowHeight?: DataTableRowHeight;
	/**
	 * `false` leaves the totals row out, when the real table has no `DataTable.Footer`.
	 * @default true
	 */
	totals?: boolean;
	/** The announced "Loading…" text, translate it in the app. */
	label?: string;
	/** Extra classes, for the frame. */
	className?: string;
	/** The rows' skeletons: `DataTable.Row` / `DataTable.Group` holding bones in their cells. */
	children?: ReactNode;
};
