import { expect, type Page, test } from '@playwright/test';

// What jsdom cannot see: the real size, the real cut of a long text, and the contrast the browser paints.
// Page: apps/catalog/pages/badge.page.tsx.
const open = async (page: Page, theme = 'light') => {
	await page.goto(`/?page=badge&theme=${theme}`);
	await page.evaluate(() => document.fonts.ready);
};

// The WCAG ratio of the painted text colour on the painted background of an element.
const contrastOf = (page: Page, selector: string) =>
	page.locator(selector).evaluateAll((elements) => {
		const parse = (value: string) => {
			const [r = 0, g = 0, b = 0] = (value.match(/[\d.]+/g) ?? []).map(Number);
			return [r, g, b];
		};
		const luminance = (rgb: number[]) => {
			const [r = 0, g = 0, b = 0] = rgb.map((c) => {
				const v = c / 255;
				return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
			});
			return 0.2126 * r + 0.7152 * g + 0.0722 * b;
		};
		return elements.map((element) => {
			const style = getComputedStyle(element);
			const [a, b] = [luminance(parse(style.color)), luminance(parse(style.backgroundColor))].sort((x, y) => y - x);
			return ((a ?? 0) + 0.05) / ((b ?? 0) + 0.05);
		});
	});

test.describe('badge', () => {
	for (const theme of ['light', 'dark']) {
		test(`${theme}: the text of every tone is at least 4.5:1 on its pill`, async ({ page }) => {
			await open(page, theme);
			const ratios = await contrastOf(page, '[data-slot=badge]');
			expect(ratios.length).toBeGreaterThan(20);
			for (const ratio of ratios) {
				expect(ratio).toBeGreaterThanOrEqual(4.5);
			}
		});
	}

	test('every badge is 20 px high, with or without an icon, a dot or a very long text', async ({ page }) => {
		await open(page);
		const heights = await page
			.locator('[data-slot=badge]')
			.evaluateAll((all) => all.map((el) => el.getBoundingClientRect().height));
		expect(new Set(heights.map((h) => Math.round(h)))).toEqual(new Set([20]));
	});

	test('a long text is cut inside a badge that stays within its parent, the whole text in the title', async ({
		page,
	}) => {
		await open(page);
		const text = 'Waiting for the supplier to confirm';
		const label = page.getByText(text).first();
		const badge = label.locator('xpath=ancestor::*[@data-slot="badge"]');
		const parent = badge.locator('xpath=..');
		const [badgeBox, parentBox] = [await badge.boundingBox(), await parent.boundingBox()];
		expect(badgeBox!.width).toBeLessThanOrEqual(parentBox!.width + 0.5);
		expect(await label.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
		expect(await label.getAttribute('title')).toBe(text);
	});

	test('a short text is not cut', async ({ page }) => {
		await open(page);
		const label = page.getByText('Paid', { exact: true }).first();
		expect(await label.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
	});

	test('text given as pieces or elements is one label, cut inside the pill, nothing painted outside it', async ({
		page,
	}) => {
		await open(page);
		const pills = page.getByTestId('joined').locator('[data-slot=badge]');
		expect(await pills.count()).toBe(3);
		for (let index = 0; index < 3; index += 1) {
			const pill = pills.nth(index);
			const label = pill.locator('> span.truncate');
			await expect(label).toHaveCount(1);
			const [pillBox, labelBox] = [await pill.boundingBox(), await label.boundingBox()];
			expect(labelBox!.x + labelBox!.width).toBeLessThanOrEqual(pillBox!.x + pillBox!.width + 0.5);
			expect(await label.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
		}
		expect(await pills.first().locator('> span.truncate').getAttribute('title')).toBe(
			'12 members of the design team today',
		);
	});

	test('a glyph inside the text (bare svg, own icon, fragment) stays on the text line: a 20 px pill, a 12 px glyph, 4 px before the text', async ({
		page,
	}) => {
		await open(page);
		const pills = page.getByTestId('glyphs').locator('[data-slot=badge]');
		expect(await pills.count()).toBe(4);
		for (let index = 0; index < 4; index += 1) {
			const pill = pills.nth(index);
			const label = pill.locator('> span.truncate');
			expect(Math.round((await pill.boundingBox())!.height)).toBe(20);
			expect(Math.round((await label.boundingBox())!.height)).toBe(16);
			const glyph = label.locator('svg').first();
			const [glyphBox, labelBox] = [await glyph.boundingBox(), await label.boundingBox()];
			expect(Math.round(glyphBox!.width)).toBe(12);
			expect(glyphBox!.y).toBeGreaterThanOrEqual(labelBox!.y - 0.5);
			expect(glyphBox!.y + glyphBox!.height).toBeLessThanOrEqual(labelBox!.y + labelBox!.height + 0.5);
		}
	});

	test('100 rows: the badge keeps its full width and the title is cut instead', async ({ page }) => {
		await open(page);
		const list = page.getByTestId('list-100');
		const row = list.locator('div > div').first();
		const badge = row.locator('[data-slot=badge]');
		const title = row.locator('span').first();
		expect((await badge.boundingBox())!.width).toBeGreaterThan(30);
		expect(await title.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
	});
});
