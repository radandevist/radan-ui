import { expect, test } from '@playwright/test';

// Layout jsdom cannot prove. Playwright hides the scrollbars of a headless browser: here they must take their width.
test.use({ launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] } });

test.beforeEach(async ({ page }) => {
	await page.goto('/?page=data-table&fixtures');
});

const edges = (cells: Element[]) =>
	cells.map((cell) => {
		const { left, right } = cell.getBoundingClientRect();
		return [Math.round(left), Math.round(right)];
	});

for (const width of [1440, 800]) {
	test(`${width} px: rows scrolling inside, the header and the totals stay aligned with them`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 });
		const demo = page.locator('[data-demo=selectable]');
		const rows = page.getByTestId('orders-rows');
		const bar = await rows.evaluate((el) => Math.round(el.getBoundingClientRect().width) - el.clientWidth);
		expect(bar).toBeGreaterThan(0);
		expect(await rows.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
		const aligned = async () => {
			const body = await rows.locator('tbody tr').first().locator('td').evaluateAll(edges);
			expect(await demo.locator('th').evaluateAll(edges)).toEqual(body);
			expect(await demo.locator('[data-grid-foot] td').evaluateAll(edges)).toEqual(body);
		};
		await expect
			.poll(() => page.getByTestId('orders-head').evaluate((el) => el.clientWidth))
			.toBe(await rows.evaluate((el) => el.clientWidth));
		await aligned();
		// To the far end both ways: the header follows sideways and stays put vertically.
		const top = (await page.getByTestId('orders-head').boundingBox())!.y;
		await rows.evaluate((el) => el.scrollTo(el.scrollWidth, 400));
		await expect.poll(() => rows.evaluate((el) => el.scrollTop)).toBe(400);
		await page.waitForTimeout(100);
		await aligned();
		expect((await page.getByTestId('orders-head').boundingBox())!.y).toBe(top);
	});
}

test('a table the page scrolls keeps its full-width header', async ({ page }) => {
	const [head, body] = await page
		.locator('main section')
		.first()
		.locator('table')
		.evaluateAll((tables) => [tables[0]!, tables[2]!].map((table) => table.parentElement!.offsetWidth));
	expect(head).toBe(body);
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
	await expect(demo.getByRole('checkbox', { checked: true })).toHaveCount(25);
	await page.keyboard.press('Tab');
	const sort = demo.getByRole('button', { name: 'Code' });
	await expect(sort).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(demo.locator('th').first()).toHaveAttribute('aria-sort', 'ascending');
	await expect(all).toBeChecked();
});

test('right to left: the scrollbar is on the left, the header and the totals stay aligned', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.evaluate(() => (document.documentElement.dir = 'rtl'));
	const demo = page.locator('[data-demo=selectable]');
	const body = () => page.getByTestId('orders-rows').locator('tbody tr').first().locator('td').evaluateAll(edges);
	expect(await page.getByTestId('orders-rows').evaluate((el) => el.clientLeft)).toBeGreaterThan(0);
	expect(await demo.locator('th').evaluateAll(edges)).toEqual(await body());
	expect(await demo.locator('[data-grid-foot] td').evaluateAll(edges)).toEqual(await body());
});
