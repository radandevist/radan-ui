import type { Page } from 'playwright-core';

import { QaSetupError } from './session';

const RULE = 'https://github.com/radandevist/radan-ui/blob/main/docs/rules/adding-to-the-view.md';

export type AddPanelCheckOptions = {
	/**
	 * CSS selectors of drawers or sheets that are allowed to hold a list of switches or checkboxes, because it is a fixed set
	 * and not items to add (the permissions of a module, the settings of a page). Matched against the dialog and its ancestors.
	 */
	allow?: string[];
};

/**
 * The rule of adding things to the current view (docs/rules/adding-to-the-view.md) on the page as it stands. Looks at every
 * open drawer or sheet (`dialog`, `role="dialog"`) that is not the library's `AddPanel` nor a confirmation, and reports the
 * ones that are a hand-made version of it, so an app can fail its own test:
 *
 * - a table of 5 rows or more whose rows hold a checkbox, a radio or a switch (rows to select);
 * - a table of 5 rows or more beside a search box (a table to add from);
 * - 5 rows or more of one list that each hold a checkbox, a radio or a switch (a list to tick).
 *
 * A table that only shows data, a form with a few checkboxes or switches, a confirmation and `AddPanel` are left alone: the
 * rule is about choosing items, not about drawers. Throws `QaSetupError` when no drawer is open, so it never passes for nothing.
 */
export const addPanelProblems = async (page: Page, options: AddPanelCheckOptions = {}): Promise<string[]> => {
	const { problems, seen } = await page.evaluate((allow) => {
		const MANY = 5;
		const found: string[] = [];
		const control = 'input[type="checkbox"],input[type="radio"],[role="checkbox"],[role="radio"],[role="switch"]';
		const search =
			'input[type="search"],[role="searchbox"],input[type="text"][aria-label*="earch" i],input[placeholder*="earch" i]';
		const visible = (el: Element) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
		const dialogs = [...document.querySelectorAll('dialog,[role="dialog"]')].filter(
			(el) =>
				visible(el) &&
				!el.closest('[inert],[aria-hidden="true"]') &&
				el.getAttribute('data-slot') !== 'add-panel' &&
				!el.closest('[data-slot="add-panel"]') &&
				!allow.some((selector) => el.closest(selector)),
		);
		for (const dialog of dialogs) {
			const name =
				dialog.getAttribute('aria-label') ?? dialog.querySelector('h1,h2,h3,[id]')?.textContent?.trim() ?? 'unnamed';
			const report = (text: string) => found.push(`drawer "${name}": ${text}`);
			let reported = false;
			for (const table of dialog.querySelectorAll('table,[role="table"],[role="grid"]')) {
				const body = [...table.querySelectorAll('tbody tr,[role="row"]')].filter(
					(row) => !row.querySelector('th,[role="columnheader"]'),
				);
				if (body.length < MANY) {
					continue;
				}
				const ticking = body.filter((row) => row.querySelector(control)).length;
				if (ticking >= MANY) {
					report(`a table of ${body.length} rows to select, built by hand: use AddPanel`);
					reported = true;
				} else if (dialog.querySelector(search)) {
					report(`a table of ${body.length} rows beside a search box, built by hand: use AddPanel`);
					reported = true;
				}
			}
			if (reported) {
				continue;
			}
			// Controls that are the rows of a list: count the distinct rows (a `<li>`, a `<tr>`, or the box's parent) under each parent.
			const groups = new Map<Element, Set<Element>>();
			for (const box of dialog.querySelectorAll(control)) {
				const row = box.closest('li,tr,[role="listitem"],[role="option"],[role="row"]') ?? box.parentElement;
				const list = row?.parentElement;
				if (row && list && row !== dialog) {
					groups.set(list, (groups.get(list) ?? new Set()).add(row));
				}
			}
			const biggest = Math.max(0, ...[...groups.values()].map((rows) => rows.size));
			if (biggest >= MANY) {
				report(`${biggest} rows of one list each hold a checkbox or a switch, built by hand: use AddPanel`);
			}
		}
		return { problems: found, seen: dialogs.length };
	}, options.allow ?? []);
	if (seen === 0) {
		throw new QaSetupError(
			`no drawer or sheet is open (a confirmation and AddPanel do not count): open the one you want to check first. The check would pass for nothing (${RULE})`,
		);
	}
	return problems.map((problem) => `${problem} (${RULE})`);
};
