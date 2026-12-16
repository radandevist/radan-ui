import { expect, test } from '@playwright/test';

// Behaviour jsdom cannot prove: real keys on the native button, and the row's layout on a 320 px phone.
test('Enter and Space toggle a row from the keyboard', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/?page=disclosure');
	const row = page.locator('[data-demo=folds] button').nth(1);
	await page.keyboard.press('Tab');
	await row.focus();
	await expect(row).toHaveAttribute('aria-expanded', 'false');
	await page.keyboard.press('Enter');
	await expect(row).toHaveAttribute('aria-expanded', 'true');
	await expect(page.locator('[data-demo=folds]').getByRole('region', { name: 'IA' })).toBeVisible();
	await page.keyboard.press('Space');
	await expect(row).toHaveAttribute('aria-expanded', 'false');
});

test('320 px: a long label with a warning meta keeps the warning whole, the label cut, nothing overlapping', async ({
	page,
}) => {
	await page.setViewportSize({ width: 320, height: 700 });
	await page.goto('/?page=disclosure');
	const box = await page.locator('[data-demo=long-warning] button').evaluate((button) => {
		const rect = (el: Element) => el.getBoundingClientRect();
		const label = button.children[1]!;
		const meta = button.querySelector('[data-tone]')!;
		const text = meta.lastElementChild!;
		const chevron = button.querySelector('[data-chevron]')!;
		return {
			labelRight: rect(label).right,
			labelCut: label.scrollWidth > label.clientWidth,
			metaLeft: rect(meta).left,
			metaRight: rect(meta).right,
			metaWidth: rect(meta).width,
			metaContent: meta.scrollWidth,
			textCut: text.scrollWidth > text.clientWidth,
			chevronLeft: rect(chevron).left,
			chevronRight: rect(chevron).right,
			buttonRight: rect(button).right,
		};
	});
	expect(box.labelCut).toBe(true);
	expect(box.textCut).toBe(false);
	// scrollWidth is rounded to whole pixels, the rect is not.
	expect(box.metaWidth).toBeGreaterThanOrEqual(box.metaContent - 1);
	expect(box.metaLeft).toBeGreaterThanOrEqual(box.labelRight);
	expect(box.chevronLeft).toBeGreaterThanOrEqual(box.metaRight);
	expect(box.chevronRight).toBeLessThanOrEqual(box.buttonRight);
});

test('every chevron ends the row at its 14 px padding, a hidden meta included (Détails du produit below md)', async ({
	page,
}) => {
	for (const width of [320, 390, 1440]) {
		await page.setViewportSize({ width, height: 900 });
		await page.goto('/?page=disclosure');
		const gaps = await page
			.locator('[data-demo=folds] button')
			.evaluateAll((buttons) =>
				buttons.map(
					(b) => b.getBoundingClientRect().right - b.querySelector('[data-chevron]')!.getBoundingClientRect().right,
				),
			);
		expect(gaps).toEqual([14, 14, 14, 14]);
	}
});

test('the meta sits 4 px from the chevron', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/?page=disclosure');
	const gap = await page
		.locator('[data-demo=folds] button')
		.first()
		.evaluate(
			(b) =>
				b.querySelector('[data-chevron]')!.getBoundingClientRect().left -
				b.querySelector('[data-tone]')!.getBoundingClientRect().right,
		);
	expect(gap).toBe(4);
});
