import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

// The layers of Sheet and ResponsiveMenu: 50 unless the app sets the variable on :root. Only a real browser resolves
// the CSS and says which surface is on top.
const zIndex = (page: Page, selector: string) => page.locator(selector).evaluate((el) => getComputedStyle(el).zIndex);

/** An app's own drawer at 80, covering the page. */
const addDrawer = (page: Page) =>
	page.evaluate(() => {
		const drawer = document.createElement('div');
		drawer.id = 'drawer';
		drawer.style.cssText = 'position:fixed;inset:0;z-index:80;background:Canvas;pointer-events:auto';
		document.body.append(drawer);
	});

const backdrop = '[data-base-ui-portal] > .bg-black\\/35';
const sheet = '[data-slot=sheet-content]';
const menu = '[data-slot=responsive-menu-content][data-mode=dropdown]';

const cases = [
	{
		name: 'Sheet',
		page: 'sheet',
		variable: '--sheet-layer',
		width: 390,
		button: 'Title + description',
		surface: sheet,
		layers: [backdrop, sheet],
	},
	{
		name: 'ResponsiveMenu dropdown',
		page: 'responsive-menu',
		variable: '--menu-layer',
		width: 1440,
		button: 'Bateau',
		surface: menu,
		layers: [`:has(> ${menu})`, menu],
	},
];

for (const { name, page: path, variable, width, button, surface, layers } of cases) {
	for (const layer of [null, '90']) {
		test(`${name}: ${layer ? `${variable} puts it above a drawer at 80` : 'layer 50 by default'}`, async ({ page }) => {
			await page.setViewportSize({ width, height: 844 });
			await page.goto(`/?page=${path}`);
			if (layer) {
				await page.addStyleTag({ content: `:root { ${variable}: ${layer} }` });
			}
			await page.getByRole('button', { name: button }).click();
			await expect(page.locator(surface)).toBeVisible();
			// At rest: the sheet has risen into the 844 px viewport.
			await expect
				.poll(() => page.locator(surface).evaluate((el) => el.getBoundingClientRect().bottom))
				.toBeLessThanOrEqual(844);
			for (const selector of layers) {
				expect(await zIndex(page, selector)).toBe(layer ?? '50');
			}
			await addDrawer(page);
			const onTop = await page.locator(surface).evaluate((el) => {
				const box = el.getBoundingClientRect();
				return el.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
			});
			expect(onTop).toBe(layer !== null);
		});
	}
}
