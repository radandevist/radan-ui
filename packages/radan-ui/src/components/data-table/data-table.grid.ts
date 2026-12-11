import { useEffect } from 'react';

/** The rows of the grid: the body's own, not the spacer, the empty state, a folded group's lines or an aria-hidden band. */
const ROWS = ':scope > table > tbody > tr:not([data-grid-skip], [hidden], [aria-hidden="true"])';

const rowsOf = (root: HTMLElement) => Array.from(root.querySelectorAll<HTMLTableRowElement>(ROWS));
const cellsOf = (row: HTMLTableRowElement) => Array.from(row.querySelectorAll<HTMLTableCellElement>(':scope > td'));

/** Where the next move lands from `row` / `col`, or `null` when the key is not ours or the edge is reached. */
export const nextCell = (
	key: string,
	row: number,
	col: number,
	rowCount: number,
	colCount: number,
): { row: number; col: number } | null => {
	let to: { row: number; col: number } | null = null;
	switch (key) {
		case 'ArrowDown':
			to = { row: row + 1, col };
			break;
		case 'ArrowUp':
			to = { row: row - 1, col };
			break;
		case 'ArrowRight':
			to = { row, col: col + 1 };
			break;
		case 'ArrowLeft':
			to = { row, col: col - 1 };
			break;
		case 'Home':
			to = { row, col: 0 };
			break;
		case 'End':
			to = { row, col: colCount - 1 };
			break;
	}
	return to && to.row >= 0 && to.row < rowCount && to.col >= 0 && to.col < colCount ? to : null;
};

/** The cells of every row of the grid, in order. */
const gridOf = (root: HTMLElement) => rowsOf(root).map(cellsOf);

/**
 * Keyboard grid over the rows of `root` (the body's scroller): one cell is the tab stop (`tabindex=0`, the others -1),
 * a focused cell becomes the stop, the arrows / Home / End move focus between cells (Home / End inside the row). Only
 * keys pressed on a cell itself count, so a button or a field inside it keeps its own arrows; Enter and the rest are the
 * row's. The stop is clamped to the rows there are, so a list that shrinks never leaves the grid out of Tab's reach.
 * Rows are found in the DOM, so any composition of `Row`s and `Group`s works. Does nothing while `enabled` is false.
 */
export const useGridNavigation = (root: HTMLElement | null, enabled: boolean) => {
	useEffect(() => {
		if (!root || !enabled) {
			return;
		}
		const stop = { row: 0, col: 0 };
		const apply = () => {
			const grid = gridOf(root);
			stop.row = Math.min(stop.row, Math.max(grid.length - 1, 0));
			for (const [r, cells] of grid.entries()) {
				for (const [c, cell] of cells.entries()) {
					cell.tabIndex = r === stop.row && c === Math.min(stop.col, cells.length - 1) ? 0 : -1;
				}
			}
		};
		/** The cell's row and column in the grid, or `null` for a cell outside it. */
		const locate = (grid: HTMLTableCellElement[][], cell: HTMLTableCellElement) => {
			const r = grid.findIndex((cells) => cells.includes(cell));
			return r < 0 ? null : { r, c: grid[r]?.indexOf(cell) ?? -1 };
		};
		const onFocusIn = (e: FocusEvent) => {
			const at = e.target instanceof HTMLTableCellElement ? locate(gridOf(root), e.target) : null;
			if (at) {
				stop.row = at.r;
				stop.col = at.c;
				apply();
			}
		};
		const onKeyDown = (e: KeyboardEvent) => {
			if (!(e.target instanceof HTMLTableCellElement) || e.altKey || e.ctrlKey || e.metaKey) {
				return;
			}
			const grid = gridOf(root);
			const at = locate(grid, e.target);
			const next = at && nextCell(e.key, at.r, at.c, grid.length, grid[at.r]?.length ?? 0);
			const nextCells = next && grid[next.row];
			// A shorter row (a group head) takes the last of its cells.
			const target = next && nextCells?.[Math.min(next.col, nextCells.length - 1)];
			if (target) {
				e.preventDefault();
				target.focus();
			}
		};
		apply();
		// Rows come and go (filters, folding, paging): the tab stop is re-clamped each time.
		const observer = new MutationObserver(apply);
		observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
		root.addEventListener('focusin', onFocusIn);
		root.addEventListener('keydown', onKeyDown);
		return () => {
			observer.disconnect();
			root.removeEventListener('focusin', onFocusIn);
			root.removeEventListener('keydown', onKeyDown);
		};
	}, [root, enabled]);
};
