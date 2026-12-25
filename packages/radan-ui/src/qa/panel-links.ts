import type { Locator, Page } from 'playwright-core';

import { QaSetupError } from './session';

/** One width per layout of the frame: a phone, a tablet, a desktop. */
const WIDTHS = [1440, 820, 390];
/** Longer than the panel's slide, and than a drawer's. */
const SETTLE_MS = 1000;

/** Which of these links nobody can click: hidden, off screen, or covered. Runs in the page. */
const unreachable = (hrefs: string[]) =>
	hrefs.filter(
		(href) =>
			![...document.querySelectorAll<HTMLAnchorElement>('a[href]')].some((link) => {
				if (link.href !== href || !link.checkVisibility({ visibilityProperty: true, opacityProperty: true })) {
					return false;
				}
				link.scrollIntoView({ block: 'nearest', behavior: 'instant' });
				const { x, y, width, height } = link.getBoundingClientRect();
				return link.contains(document.elementFromPoint(x + width / 2, y + height / 2));
			}),
	);

/**
 * The frame rule (docs/rules/app-shell.md) on the page as it stands: every link of the `AppShell.Panel` can be clicked at
 * 1440, 820 and 390 px. When some are not on screen it presses what a user would: the panel's toggle, or `menuButton`, the
 * button that opens your phone navigation. Empty when all is well. Throws `QaSetupError` when the page has no panel link:
 * it would pass for nothing.
 */
export const panelLinkProblems = async (page: Page, menuButton: Locator): Promise<string[]> => {
	const before = page.viewportSize();
	const opener = menuButton.or(page.locator('[data-slot="app-shell-panel-toggle"]')).filter({ visible: true }).first();
	const hrefs = await page.evaluate(() => [
		...new Set(
			[...document.querySelectorAll<HTMLAnchorElement>('[data-slot="app-shell-panel"] a[href]')].map((a) => a.href),
		),
	]);
	if (hrefs.length === 0) {
		throw new QaSetupError('no link in an AppShell.Panel on this page: the check would pass for nothing');
	}
	const missing = async () => {
		await page.waitForTimeout(SETTLE_MS);
		return page.evaluate(unreachable, hrefs);
	};
	const problems: string[] = [];
	for (const width of WIDTHS) {
		await page.setViewportSize({ width, height: 844 });
		let left = await missing();
		if (left.length > 0 && (await opener.count()) > 0) {
			await opener.click();
			left = await missing();
		}
		problems.push(...left.map((href) => `${width} px: no way to reach ${href}`));
	}
	if (before) {
		await page.setViewportSize(before);
	}
	return problems;
};
