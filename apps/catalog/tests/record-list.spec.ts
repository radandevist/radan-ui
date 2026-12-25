import { expect, test } from '@playwright/test';

// Real keys and real layout for the controls beside a row.
test.beforeEach(async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/?page=record-list&fixtures');
});

test('Tab goes checkbox, row, menu; Space checks without opening the row, Enter opens it', async ({ page }) => {
	const demo = page.locator('[data-demo=beside]');
	const checkbox = demo.getByRole('checkbox', { name: 'Sélectionner V-118' });
	const opened = page.getByText('Vente choisie :');
	await checkbox.focus();
	await page.keyboard.press('Space');
	await expect(checkbox).toBeChecked();
	await expect(opened).toHaveText('Vente choisie : aucune');
	await page.keyboard.press('Tab');
	await expect(demo.getByRole('button', { name: /^V-118 · Cactus dansant/ })).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(opened).toHaveText('Vente choisie : V-118');
	await page.keyboard.press('Tab');
	const menu = demo.getByRole('button', { name: 'Actions de V-118' });
	await expect(menu).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page.getByRole('dialog', { name: 'Actions de V-118' })).toBeVisible();
	expect(await page.locator('button button, button input').count()).toBe(0);
});

test('320 px: the lead, the row and the action share the line, nothing overlaps nor overflows', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 700 });
	const boxes = await page
		.locator('[data-demo=beside] li')
		.evaluateAll((rows) =>
			rows.map((row) => [row, ...row.children].map((el) => el.getBoundingClientRect()).map((r) => [r.left, r.right])),
		);
	for (const [row, lead, main, action] of boxes) {
		expect(lead![0]).toBeGreaterThanOrEqual(row![0]!);
		expect(main![0]).toBeGreaterThanOrEqual(lead![1]!);
		expect(action![0]).toBeGreaterThanOrEqual(main![1]!);
		expect(action![1]).toBeLessThanOrEqual(row![1]!);
	}
});
