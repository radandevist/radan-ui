import type { Page } from 'playwright-core';

import { QaSetupError } from './session';

const RULE = 'https://github.com/radandevist/radan-ui/blob/main/docs/rules/table-scroll.md';

/**
 * The table rule (docs/rules/table-scroll.md) on the page as it stands. Empty when, for every `DataTable` taller than its
 * scroller, only the window, `<main>` or the body of a dialog scrolls, and the header and the totals stay in sight, covered
 * by nothing. A shorter table proves nothing and is left out. Call it from md, once the rows are there. Throws
 * `QaSetupError` when it would pass for nothing: no table on screen, or only short ones.
 */
export const tableScrollProblems = async (page: Page): Promise<string[]> => {
	const { problems, tested, tables, shown } = await page.evaluate(() => {
		const found: string[] = [];
		const count = { tested: 0, tables: 0, shown: 0 };
		const tag = (el: Element) => {
			const names = el.getAttribute('class')?.trim();
			const text = `<${el.localName}${el.id ? ` id="${el.id}"` : ''}${names ? ` class="${names}"` : ''}>`;
			return text.length > 120 ? `${text.slice(0, 117)}…>` : text;
		};
		const root = document.scrollingElement ?? document.documentElement;
		// `<body>` is a box of its own only when `<html>` keeps its overflow; else the window takes it.
		const isWindow = (el: Element) =>
			el === document.documentElement ||
			(el === document.body && getComputedStyle(document.documentElement).overflowY === 'visible');
		const overflow = (el: Element) => getComputedStyle(el).overflowY;
		// What a sticky header sticks to: any overflow but `visible` and `clip`, even with nothing to scroll.
		const holderOf = (el: Element) => {
			let parent = el.parentElement;
			while (parent && !isWindow(parent) && /visible|clip/.test(overflow(parent))) {
				parent = parent.parentElement;
			}
			return !parent || isWindow(parent) ? root : parent;
		};
		const scrolls = (el: Element) =>
			el.scrollHeight > el.clientHeight + 1 && (el === root || /auto|scroll/.test(overflow(el)));
		const isPageScroller = (el: Element) => {
			if (el === root || el.querySelector('main') || el.localName === 'main') {
				return true;
			}
			// In a dialog, its body: the outermost box that can scroll.
			const dialog = el.closest('dialog,[role="dialog"],[role="alertdialog"]');
			if (!dialog) {
				return false;
			}
			for (let up = el; up !== dialog && up.parentElement;) {
				up = up.parentElement;
				if (/auto|scroll/.test(overflow(up))) {
					return false;
				}
			}
			return true;
		};
		for (const spacer of document.querySelectorAll('tr[data-spacer]')) {
			// Every `DataTable.Body` ends with a spacer row; its table's parent is the box that scrolls the rows sideways.
			const rows = spacer.closest('table')?.parentElement;
			const frame = rows?.parentElement;
			if (!rows || !frame) {
				continue;
			}
			count.tables++;
			// Under an open dialog the page is inert: nothing there can be seen or hit.
			if (frame.getBoundingClientRect().height === 0 || frame.closest('[inert],[aria-hidden="true"]')) {
				continue;
			}
			count.shown++;
			const name = frame.getAttribute('aria-label') ?? frame.querySelector('th')?.textContent?.trim();
			const report = (text: string) => found.push(`table "${name || count.tables}": ${text}`);
			if (rows.scrollHeight > rows.clientHeight + 1) {
				count.tested++;
				report(
					`the rows scroll inside the table (${rows.scrollHeight - rows.clientHeight} px hidden), a box above it has a fixed height`,
				);
				continue;
			}
			const holder = holderOf(frame);
			let cut: Element | null = frame.parentElement;
			while (cut && cut !== holder && cut !== root) {
				if (overflow(cut) === 'clip' && frame.getBoundingClientRect().bottom > cut.getBoundingClientRect().bottom + 1) {
					break;
				}
				cut = cut.parentElement;
			}
			if (cut && cut !== holder && cut !== root) {
				count.tested++;
				report(`${tag(cut)} cuts the rows off, nothing can scroll to them`);
				continue;
			}
			if (holder !== root && !scrolls(holder)) {
				if (frame.getBoundingClientRect().bottom > holder.getBoundingClientRect().bottom + 1) {
					count.tested++;
					report(`${tag(holder)} cuts the rows off, nothing can scroll to them`);
					continue;
				}
				let outer = holderOf(holder);
				while (outer !== root && !scrolls(outer)) {
					outer = holderOf(outer);
				}
				if (scrolls(outer) && frame.offsetHeight > outer.clientHeight) {
					count.tested++;
					const { overflowX, overflowY } = getComputedStyle(holder);
					report(
						`${tag(holder)} holds the header, which leaves with it: its overflow is ${overflowX} / ${overflowY} (x / y). Use overflow-clip, the table scrolls sideways by itself`,
					);
				}
				continue;
			}
			if (!scrolls(holder)) {
				continue;
			}
			if (!isPageScroller(holder)) {
				count.tested++;
				report(
					`the rows scroll in a box inside the page, ${tag(holder)}: only the window, <main> or a dialog's body may`,
				);
				continue;
			}
			if (frame.offsetHeight <= holder.clientHeight) {
				continue;
			}
			count.tested++;
			const top = holder === root ? 0 : holder.getBoundingClientRect().top + holder.clientTop;
			const bottom = top + holder.clientHeight;
			const before = holder.scrollTop;
			// The table ignores the pointer while its page scrolls: a hit test would go through it.
			const pointer = frame.style.pointerEvents;
			frame.style.pointerEvents = 'auto';
			const checkPinned = (part: Element | null | undefined, label: string) => {
				if (!part) {
					return;
				}
				const box = part.getBoundingClientRect();
				if (box.top < top - 1 || box.bottom > bottom + 1) {
					report(`the ${label} not stay on screen when the page scrolls`);
					return;
				}
				const sides = frame.getBoundingClientRect();
				const x = (Math.max(sides.left, 0) + Math.min(sides.right, innerWidth)) / 2;
				for (const y of [box.top + 4, box.bottom - 4]) {
					const hit = document.elementFromPoint(x, y);
					if (hit && !part.contains(hit)) {
						report(`the ${label} not stay in sight: ${tag(hit)} covers it, its offset is wrong`);
						return;
					}
				}
			};
			const scrollTo = (y: number) =>
				holder.scrollBy({ top: frame.getBoundingClientRect().top + y - top, behavior: 'instant' });
			// The middle of the table at the top of the scroller: only a pinned header is in sight.
			scrollTo(frame.offsetHeight / 2);
			checkPinned(rows.parentElement?.querySelector('thead')?.closest('table')?.parentElement, 'header does');
			// Its top there: only pinned totals are in sight.
			scrollTo(0);
			checkPinned(frame.querySelector('[data-grid-foot]'), 'totals do');
			holder.scrollTo({ top: before, behavior: 'instant' });
			frame.style.pointerEvents = pointer;
		}
		return { problems: found, ...count };
	});
	if (tested === 0) {
		let reason = 'every table fits its scroller: seed more rows or use a lower viewport';
		if (tables === 0) {
			reason = 'no DataTable on this page: wait for its rows, a skeleton does not count';
		} else if (shown === 0) {
			reason = 'no DataTable is shown: below md (768 px) the cards take its place, use a wider viewport';
		}
		throw new QaSetupError(`${reason}. The check would pass for nothing (${RULE})`);
	}
	return problems.map((problem) => `${problem} (${RULE})`);
};
