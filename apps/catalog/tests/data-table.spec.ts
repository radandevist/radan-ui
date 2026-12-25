import { expect, test } from '@playwright/test';

// Layers and real keys, which jsdom cannot prove.
test.beforeEach(async ({ page }) => {
	await page.goto('/?page=data-table&fixtures');
});

test('the layers of the table stay inside it: a page bar at z-index 1 covers the pinned header', async ({ page }) => {
	const onTop = await page.getByTestId('orders-head').evaluate((head) => {
		head.scrollIntoView({ block: 'center' });
		const { x, y, width } = head.getBoundingClientRect();
		const bar = document.createElement('div');
		bar.style.cssText = `position:fixed;z-index:1;left:${x}px;top:${y}px;width:${width}px;height:20px`;
		document.body.append(bar);
		return document.elementFromPoint(x + 20, y + 10) === bar;
	});
	expect(onTop).toBe(true);
});

test('keyboard: Tab goes from the select-all checkbox to the sort button; Space checks, Enter sorts', async ({
	page,
}) => {
	const demo = page.locator('[data-demo=selectable]');
	const all = demo.getByRole('checkbox', { name: 'Select all orders' });
	await all.focus();
	await page.keyboard.press('Space');
	await expect(all).toBeChecked();
	await expect(demo.getByRole('checkbox', { checked: true })).toHaveCount(7);
	await page.keyboard.press('Tab');
	const sort = demo.getByRole('button', { name: 'Code' });
	await expect(sort).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(demo.locator('th').first()).toHaveAttribute('aria-sort', 'ascending');
	await expect(all).toBeChecked();
});
