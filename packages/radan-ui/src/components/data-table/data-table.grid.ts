import { useEffect } from 'react';

const ROW = 'tr:not([data-grid-skip], [hidden], [aria-hidden="true"])';

const rowsOf = (root: HTMLElement) =>
	Array.from(root.querySelectorAll<HTMLTableRowElement>(`:scope > table > tbody > ${ROW}`));
const frameOf = (root: HTMLElement) => root.closest<HTMLElement>('[role="grid"]') ?? root;

/** The body's rows, then the totals row (the frame's `[data-grid-foot]`). */
const gridOf = (root: HTMLElement) =>
	[
		...rowsOf(root),
		...frameOf(root).querySelectorAll<HTMLTableRowElement>('[data-grid-foot] > table > tbody > tr'),
	].map((row) => Array.from(row.querySelectorAll<HTMLTableCellElement>(':scope > td')));

const MOVES = new Map<string, readonly [number, number]>([
	['ArrowDown', [1, 0]],
	['ArrowUp', [-1, 0]],
	['ArrowRight', [0, 1]],
	['ArrowLeft', [0, -1]],
	['Home', [0, -Infinity]],
	['End', [0, Infinity]],
]);

/** Where a key moves from `row` / `col`, or `null`; a vertical move keeps `col` for the caller to clamp. */
export const nextCell = (key: string, row: number, col: number, rowCount: number, colCount: number) => {
	const move = MOVES.get(key);
	if (!move) {
		return null;
	}
	const r = row + move[0];
	const c = move[0] ? col : Math.min(Math.max(col + move[1], 0), colCount - 1);
	return r >= 0 && r < rowCount && (move[0] || c !== col) ? { row: r, col: c } : null;
};

/** Keyboard grid over the body's rows: the focused cell is the one tab stop (cells render -1); keys on a cell only. */
export const useGridNavigation = (root: HTMLElement | null, enabled: boolean) => {
	useEffect(() => {
		if (!root || !enabled) {
			return;
		}
		const frame = frameOf(root);
		let stop: HTMLTableCellElement | null = null;
		let focused = false;
		let vertical = false;
		let leaving: ReturnType<typeof setTimeout> | undefined;
		const at = { row: 0, col: 0, want: 0 };
		const take = (cell: HTMLTableCellElement) => {
			if (stop) {
				stop.tabIndex = -1;
			}
			cell.tabIndex = 0;
			stop = cell;
		};
		const apply = () => {
			if (stop?.isConnected && frame.contains(stop) && stop.parentElement?.matches(ROW)) {
				return;
			}
			const grid = gridOf(root);
			const cells = grid[Math.min(at.row, grid.length - 1)];
			const next = cells?.[Math.min(at.col, cells.length - 1)];
			if (next) {
				const lost = focused && (document.activeElement === stop || !frame.contains(document.activeElement));
				take(next);
				if (lost) {
					next.focus();
				}
			}
		};
		const locate = (grid: HTMLTableCellElement[][], cell: HTMLTableCellElement) => {
			const row = grid.findIndex((cells) => cells.includes(cell));
			return row < 0 ? null : { row, col: grid[row]?.indexOf(cell) ?? -1 };
		};
		const onFocusIn = (e: FocusEvent) => {
			focused = true;
			const found = e.target instanceof HTMLTableCellElement ? locate(gridOf(root), e.target) : null;
			if (found && e.target instanceof HTMLTableCellElement) {
				at.row = found.row;
				at.col = found.col;
				at.want = vertical ? at.want : found.col;
				take(e.target);
			}
		};
		const onKeyDown = (e: KeyboardEvent) => {
			if (!(e.target instanceof HTMLTableCellElement) || e.altKey || e.ctrlKey || e.metaKey) {
				return;
			}
			const grid = gridOf(root);
			const from = locate(grid, e.target);
			vertical = e.key === 'ArrowUp' || e.key === 'ArrowDown';
			const next =
				from && nextCell(e.key, from.row, vertical ? at.want : from.col, grid.length, grid[from.row]?.length ?? 0);
			const cells = next && grid[next.row];
			const target = next && cells?.[Math.min(next.col, cells.length - 1)];
			if (target) {
				e.preventDefault();
				// The pinned first column must not cover the cell scrolled into view.
				(target.closest<HTMLElement>('[data-grid-foot]') ?? root).style.scrollPaddingLeft =
					`${grid[next.row]?.[0]?.offsetWidth ?? 0}px`;
				target.focus();
			}
			vertical = false;
		};
		const onFocusOut = (e: FocusEvent) => {
			if (e.relatedTarget) {
				focused = false;
				return;
			}
			// Focus went nowhere (a click on the page, a blur) or its cell was removed. A removal is seen by `apply` first
			// (a microtask); if the stop is still there afterwards, focus is gone for good.
			clearTimeout(leaving);
			leaving = setTimeout(() => {
				if (stop?.isConnected && !frame.contains(document.activeElement)) {
					focused = false;
				}
			}, 0);
		};
		apply();
		const observer = new MutationObserver(apply);
		observer.observe(frame, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
		frame.addEventListener('focusin', onFocusIn);
		frame.addEventListener('focusout', onFocusOut);
		frame.addEventListener('keydown', onKeyDown);
		return () => {
			clearTimeout(leaving);
			observer.disconnect();
			frame.removeEventListener('focusin', onFocusIn);
			frame.removeEventListener('focusout', onFocusOut);
			frame.removeEventListener('keydown', onKeyDown);
		};
	}, [root, enabled]);
};
