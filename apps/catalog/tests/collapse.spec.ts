import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';

// jsdom has no layout: only a real browser says which element a click lands on (issue #163).
const boxOf = async (el: Locator) => {
	const box = await el.boundingBox();
	if (!box) {
		throw new Error('no box');
	}
	return box;
};

const clickEdge = async (page: Page, demo: string, edge: 'bottom' | 'right') => {
	const button = page.locator(`[data-demo=${demo}] [data-hit=before]`);
	await button.scrollIntoViewIfNeeded();
	const box = await boxOf(button);
	const x = edge === 'bottom' ? box.x + box.width / 2 : box.x + box.width - 1;
	const y = edge === 'bottom' ? box.y + box.height - 1 : box.y + box.height / 2;
	await button.evaluate((el) => {
		el.addEventListener('click', () => {
			el.dataset.hits = String(Number(el.dataset.hits ?? 0) + 1);
		});
	});
	await page.mouse.click(x, y);
	return button.evaluate((el) => el.dataset.hits);
};

test.beforeEach(async ({ page }) => {
	await page.setViewportSize({ width: 900, height: 1400 });
	await page.goto('/?page=collapse&fixtures');
});

test('a button right before an open y Collapse still takes a click on its bottom edge', async ({ page }) => {
	expect(await clickEdge(page, 'hit-y', 'bottom')).toBe('1');
});

test('a button right before an open x Collapse still takes a click on its right edge', async ({ page }) => {
	expect(await clickEdge(page, 'hit-x', 'right')).toBe('1');
});

test('nested Collapses: the content takes its clicks, the button before it too', async ({ page }) => {
	expect(await clickEdge(page, 'hit-nested', 'bottom')).toBe('1');
	await page.locator('[data-demo=hit-nested] [data-hit=inner]').click();
});

test('a closed x Collapse gives no click to its content', async ({ page }) => {
	const box = await boxOf(page.locator('[data-demo=hit-closed] [data-hit=inner]'));
	const reached = await page.evaluate(
		([x, y]) => document.elementFromPoint(x ?? 0, y ?? 0)?.closest('[data-hit=inner]') != null,
		[box.x + box.width / 2, box.y + box.height / 2],
	);
	expect(reached).toBe(false);
});
