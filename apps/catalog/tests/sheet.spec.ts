import { expect, test } from '@playwright/test';

// The second click of a double click on the opener lands on the backdrop: it must not close the sheet.
for (const [name, size] of [
	['1920', { width: 1920, height: 1080 }],
	['390', { width: 390, height: 844 }],
] as const) {
	for (const gap of [20, 80, 200]) {
		test(`${name}: a double click on the opener (${gap} ms apart) leaves the sheet open`, async ({ page }) => {
			await page.setViewportSize(size);
			await page.goto('/?page=sheet');
			const opener = (await page.getByRole('button', { name: 'Title + description' }).boundingBox())!;
			const [x, y] = [opener.x + opener.width / 2, opener.y + opener.height / 2];
			await page.mouse.move(x, y);
			await page.mouse.down({ clickCount: 1 });
			await page.mouse.up({ clickCount: 1 });
			await page.waitForTimeout(gap);
			await page.mouse.down({ clickCount: 2 });
			await page.mouse.up({ clickCount: 2 });
			await page.waitForTimeout(900);
			await expect(page.getByRole('dialog', { name: 'Filters' })).toBeVisible();
		});
	}
}
