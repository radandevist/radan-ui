import type { Page } from 'playwright-core';

import { QaSetupError } from './session';

/**
 * The table rule (docs/rules/table-scroll.md) on the page as it stands: empty when the page, or the drawer, scrolls and
 * every `DataTable` on screen keeps its header in view. Call it from md, once the rows are there. Throws `QaSetupError`
 * when it would pass for nothing: no table on screen, or none taller than its scroller (seed more rows).
 */
export const tableScrollProblems = async (page: Page): Promise<string[]> => {
	const { problems, proven } = await page.evaluate(() => {
		const found: string[] = [];
		let tested = 0;
		// Every `DataTable.Body` ends with a spacer row; its table's parent is the box that scrolls the rows sideways.
		for (const spacer of document.querySelectorAll('tr[data-spacer]')) {
			const rows = spacer.closest('table')?.parentElement;
			const frame = rows?.parentElement;
			if (!rows || !frame || frame.getBoundingClientRect().height === 0) {
				continue;
			}
			if (rows.scrollHeight > rows.clientHeight + 1) {
				tested++;
				found.push(`the rows scroll inside the table (${rows.scrollHeight - rows.clientHeight} px hidden)`);
				continue;
			}
			let scroller = frame.parentElement;
			while (scroller && !/auto|scroll/.test(getComputedStyle(scroller).overflowY)) {
				scroller = scroller.parentElement;
			}
			const root = document.scrollingElement ?? document.documentElement;
			const box = scroller && scroller !== document.body ? scroller : root;
			const top = box === root ? 0 : box.getBoundingClientRect().top;
			if (frame.offsetHeight <= box.clientHeight || box.scrollHeight <= box.clientHeight) {
				continue;
			}
			tested++;
			const before = box.scrollTop;
			// The middle of the table at the top of the scroller: a header that is not pinned is out of sight.
			box.scrollBy({ top: frame.getBoundingClientRect().top + frame.offsetHeight / 2 - top, behavior: 'instant' });
			const head = frame.querySelector('thead')?.getBoundingClientRect();
			if (!head || head.top < top - 1 || head.bottom > top + box.clientHeight + 1) {
				found.push('the header leaves the screen when the page scrolls');
			}
			box.scrollTo({ top: before, behavior: 'instant' });
		}
		return { problems: found, proven: tested > 0 };
	});
	if (!proven) {
		throw new QaSetupError(
			'no table taller than its scroller on screen: seed more rows, the check would pass for nothing',
		);
	}
	return problems;
};
