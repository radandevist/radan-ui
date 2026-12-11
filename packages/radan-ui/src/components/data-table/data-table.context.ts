import { createContext, use, type RefObject } from 'react';

import type { DataTableColumn, DataTableRowHeight, DataTableSorting, DataTableView } from './data-table.contract';
import { pushScroll, scrolledByBrowser } from './data-table.hooks';

/** What the root shares with its parts. */
export type TableState = {
	columns: readonly DataTableColumn[];
	view: DataTableView | undefined;
	rowHeight: DataTableRowHeight | undefined;
	grid: boolean;
	sorting: DataTableSorting;
	onSorting: ((sorting: DataTableSorting) => void) | undefined;
	/** The sideways scroller (the body's), state so the cells that read it re-render once it exists. */
	scroller: HTMLDivElement | null;
	setScroller: (el: HTMLDivElement | null) => void;
	/** The pinned header and totals boxes: they follow the scroller sideways. */
	pinned: RefObject<Set<HTMLElement>>;
};

export const TableContext = createContext<TableState | null>(null);

export const useTableState = () => {
	const state = use(TableContext);
	if (!state) {
		throw new Error('DataTable parts must be rendered inside <DataTable>');
	}
	return state;
};

/** The sideways scroller of the table (null before it mounts): a cell may keep a floating card inside it. */
export const useDataTableScroller = () => useTableState().scroller;

/** What kind of row a cell sits in; `first` / `last` place a line inside its group's inset. */
export type RowKind =
	| { kind: 'row' }
	| { kind: 'head'; open: boolean }
	| { kind: 'line'; first: boolean; last: boolean }
	| { kind: 'foot' };

export const RowContext = createContext<RowKind>({ kind: 'row' });
/** A cell's place among its row's cells (set for lines and foots, whose inset needs it). */
export const CellPositionContext = createContext<{ index: number; count: number }>({ index: 0, count: 1 });
export const GroupContext = createContext<{ open: boolean }>({ open: true });
/** The first / last line of a group's inset, set by `Group.Lines`. */
export const LinePlaceContext = createContext<{ first: boolean; last: boolean }>({ first: false, last: false });

/** A ref callback that registers a pinned box (the header, the totals): the body's scroll carries it sideways. */
export const usePinnedRef = () => {
	const { pinned, scroller } = useTableState();
	return (el: HTMLElement | null) => {
		if (!el) {
			return;
		}
		pinned.current.add(el);
		// A box that mounts (or whose scroller is replaced) later than the body's scroll starts aligned with it.
		pushScroll(el, scroller?.scrollLeft ?? 0);
		// The browser may scroll the box itself (focus, click on a clipped header): the body follows, which realigns the others.
		const onScroll = () => {
			if (scroller && scrolledByBrowser(el)) {
				scroller.scrollLeft = el.scrollLeft;
			}
		};
		el.addEventListener('scroll', onScroll);
		return () => {
			el.removeEventListener('scroll', onScroll);
			pinned.current.delete(el);
		};
	};
};
