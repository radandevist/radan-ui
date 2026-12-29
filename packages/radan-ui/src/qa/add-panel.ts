import type { Page } from 'playwright-core';

import { QaSetupError } from './session';

const RULE = 'https://github.com/radandevist/radan-ui/blob/main/docs/rules/adding-to-the-view.md';

export type AddPanelCheckOptions = {
	/**
	 * CSS selectors of drawers or sheets that are allowed to hold a list of switches or checkboxes, because it is a fixed set
	 * and not items to add (the permissions of a module, the settings of a page). Matched against the dialog and its ancestors.
	 */
	allow?: string[];
	/** A CSS selector for the search box of your app, when the check does not know it (it knows `type="search"`, `role="searchbox"` and a name, label or placeholder with search, recherche, chercher, filtre or buscar). */
	search?: string;
};

/**
 * The rule of adding things to the current view (docs/rules/adding-to-the-view.md) on the page as it stands. Looks at every
 * open drawer or sheet (`dialog`, `role="dialog"`) that is not the library's `AddPanel` nor a confirmation, and reports the
 * ones that are a hand-made version of it, so an app can fail its own test:
 *
 * - a table of 5 rows or more whose rows hold a checkbox or a switch (rows to select);
 * - a table of 5 rows or more beside a search box (a table to add from);
 * - 5 rows or more of one list that each hold a checkbox or a switch (a list to tick), whatever the markup of a row (`li`, `div`, `label`).
 *
 * A table that only shows data, a form with a few checkboxes or switches or with radio options (one choice among a few, not
 * items to add), a confirmation (`alertdialog`) and `AddPanel` are left alone: the
 * rule is about choosing items, not about drawers. Throws `QaSetupError` when no drawer is open, so it never passes for nothing.
 */
export const addPanelProblems = async (page: Page, options: AddPanelCheckOptions = {}): Promise<string[]> => {
	const { problems, seen } = await page.evaluate(
		({ allow, searchSelector }) => {
			const MANY = 5;
			const found: string[] = [];
			// Radio options are one choice among a few: not items to add.
			const control = 'input[type="checkbox"],[role="checkbox"],[role="switch"],[role="option"]';
			const word = /search|recherch|chercher|filtr|filter|buscar|find/i;
			const hasSearch = (dialog: Element) =>
				(searchSelector !== '' && dialog.querySelector(searchSelector) !== null) ||
				[...dialog.querySelectorAll('input,[role="searchbox"]')].some(
					(el) =>
						el.getAttribute('type') === 'search' ||
						el.getAttribute('role') === 'searchbox' ||
						(['text', null, ''].includes(el.getAttribute('type')) &&
							word.test(
								`${el.getAttribute('aria-label') ?? ''} ${el.getAttribute('placeholder') ?? ''} ${el.getAttribute('name') ?? ''} ${(el instanceof HTMLInputElement ? el.labels?.[0]?.textContent : '') ?? ''}`,
							)),
				);
			const visible = (el: Element) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
			const dialogs = [...document.querySelectorAll('dialog,[role="dialog"]')].filter(
				(el) =>
					visible(el) &&
					el.getAttribute('role') !== 'alertdialog' &&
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
					} else if (hasSearch(dialog)) {
						report(`a table of ${body.length} rows beside a search box, built by hand: use AddPanel`);
						reported = true;
					}
				}
				if (reported) {
					continue;
				}
				// Controls that are the rows of a list, whatever the markup: from each control, climb to the lowest ancestor that
				// repeats (its parent holds 5 siblings of the same tag that each hold a control) and count those rows.
				const groups = new Map<Element, number>();
				for (const box of dialog.querySelectorAll(control)) {
					// A row that is itself the control (a button with role checkbox or option, a native option) starts at the control.
					for (let el: Element | null = box; el && el !== dialog; el = el.parentElement) {
						const parent: Element | null = el.parentElement;
						if (!parent) {
							break;
						}
						// A sibling is a row when it holds a control or is one.
						const kin = [...parent.children].filter(
							(child) => child.tagName === el?.tagName && (child.matches(control) || child.querySelector(control)),
						);
						// Five sections that each hold one control are a form, not a list: the rows of a list sit next to each
						// other with nothing else between them, so their parent holds little else than them.
						const sections = kin.filter((child) => child.querySelectorAll('label,legend,h1,h2,h3,h4').length > 1);
						if (kin.length >= MANY && sections.length < MANY) {
							groups.set(parent, kin.length);
							break;
						}
					}
				}
				const biggest = Math.max(0, ...groups.values());
				if (biggest >= MANY) {
					report(`${biggest} rows of one list each hold a checkbox or a switch, built by hand: use AddPanel`);
				}
			}
			return { problems: found, seen: dialogs.length };
		},
		{ allow: options.allow ?? [], searchSelector: options.search ?? '' },
	);
	if (seen === 0) {
		throw new QaSetupError(
			`no drawer or sheet is open (a confirmation and AddPanel do not count): open the one you want to check first. The check would pass for nothing (${RULE})`,
		);
	}
	return problems.map((problem) => `${problem} (${RULE})`);
};
