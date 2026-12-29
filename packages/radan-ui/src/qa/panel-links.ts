import type { Locator, Page } from 'playwright-core';

import { QaSetupError } from './session';

/** One width per layout of the frame: a phone, a tablet, a desktop. */
const WIDTHS = [1440, 820, 390];
/** Longer than the panel's slide, and than a drawer's. */
const SETTLE_MS = 1000;

/** Which of these links nobody can click: hidden, off screen, covered, or cut off by a box that does not scroll. Runs in the page. */
const unreachable = (hrefs: string[]) => {
	/** Scrolls to the link as a user could: a box with `overflow: hidden` moves for a script, never for a user. */
	const scrollTo = (link: Element) => {
		const boxes: { box: Element; top: number; left: number; x: string; y: string }[] = [];
		for (let box = link.parentElement; box; box = box.parentElement) {
			const { overflowX: x, overflowY: y } = getComputedStyle(box);
			boxes.push({ box, top: box.scrollTop, left: box.scrollLeft, x, y });
		}
		link.scrollIntoView({ block: 'nearest', behavior: 'instant' });
		for (const { box, top, left, x, y } of boxes) {
			box.scrollTo({
				top: y === 'hidden' ? top : box.scrollTop,
				left: x === 'hidden' ? left : box.scrollLeft,
				behavior: 'instant',
			});
		}
	};
	// The page may link to the same places, but only this page does: its links do not count.
	const links = [...document.querySelectorAll<HTMLAnchorElement>('a[href]')].filter(
		(link) => !link.closest('[data-slot="app-shell-main"]'),
	);
	return hrefs.filter(
		(href) =>
			!links.some((link) => {
				if (link.href !== href || !link.checkVisibility({ visibilityProperty: true, opacityProperty: true })) {
					return false;
				}
				scrollTo(link);
				const { x, y, width, height } = link.getBoundingClientRect();
				return link.contains(document.elementFromPoint(x + width / 2, y + height / 2));
			}),
	);
};

/**
 * The frame rule (docs/rules/app-shell.md) on the page as it stands: every link of the `AppShell.Panel` can be clicked at
 * 1440, 820 and 390 px, outside the page itself. When some are not on screen it presses what a user would: the panel's
 * toggle, or `menuButton`, the button that opens your phone navigation. It then closes what it opened (the navigation with
 * Escape) and restores the size of the window. Empty when all is well. Throws `QaSetupError` when the page has no panel
 * link: it would pass for nothing.
 */
export const panelLinkProblems = async (page: Page, menuButton: Locator): Promise<string[]> => {
	const before = page.viewportSize();
	const toggle = page.locator('[data-slot="app-shell-panel-toggle"]').filter({ visible: true }).first();
	const menu = menuButton.filter({ visible: true }).first();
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
	/** Opens what this width has, looks again, and closes it: what was reachable before the press stays so. */
	const missingOnceOpen = async (left: string[]) => {
		const hasToggle = (await toggle.count()) > 0;
		if (!hasToggle && (await menu.count()) === 0) {
			return left;
		}
		await (hasToggle ? toggle : menu).click();
		try {
			const still = await missing();
			const stillMissing = new Set(still);
			return left.filter((href) => stillMissing.has(href));
		} finally {
			await (hasToggle ? toggle.click() : page.keyboard.press('Escape'));
			await page.waitForTimeout(SETTLE_MS);
		}
	};
	const problems: string[] = [];
	try {
		for (const width of WIDTHS) {
			await page.setViewportSize({ width, height: 844 });
			const hidden = await missing();
			const left = hidden.length > 0 ? await missingOnceOpen(hidden) : [];
			problems.push(...left.map((href) => `${width} px: no way to reach ${href}`));
		}
	} finally {
		if (before) {
			await page.setViewportSize(before);
		}
	}
	return problems;
};
