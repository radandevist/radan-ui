import { expect, type Page, test } from '@playwright/test';

// What jsdom cannot see: sizes in pixels, the colour painted for a name, the contrast of the initials, and that a late
// or broken picture moves nothing. Page: apps/catalog/pages/avatar.page.tsx.
const open = async (page: Page, theme = 'light') => {
	await page.goto(`/?page=avatar&theme=${theme}`);
	await page.evaluate(() => document.fonts.ready);
};

const rgb = (value: string) => (value.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
const luminance = (color: number[]) => {
	const [r = 0, g = 0, b = 0] = color.map((c) => {
		const v = c / 255;
		return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: number[], b: number[]) => {
	const [hi = 0, lo = 0] = [luminance(a), luminance(b)].sort((x, y) => y - x);
	return (hi + 0.05) / (lo + 0.05);
};

// The first app's palette, in the order of its hash: a name must land on the same colour there and here.
const palette = [
	['Tiana', 'rgb(15, 118, 110)'],
	['Mia Dupont', 'rgb(109, 40, 217)'],
	['Fanja', 'rgb(190, 24, 93)'],
	['Zo', 'rgb(190, 18, 60)'],
	['Elsa Moreau', 'rgb(194, 65, 12)'],
	['Hugo Simon', 'rgb(3, 105, 161)'],
	['Soa', 'rgb(14, 116, 144)'],
	['Mamy', 'rgb(162, 28, 175)'],
] as const;

test.describe('avatar', () => {
	for (const theme of ['light', 'dark']) {
		test(`${theme}: the eight names land on the first app's eight colours, white initials at least 4.5:1`, async ({
			page,
		}) => {
			await open(page, theme);
			const swatches = page.locator('section', { hasText: 'The eight colours' }).locator('[data-slot=avatar-fallback]');
			expect(await swatches.count()).toBe(8);
			for (const [index, [name, colour]] of palette.entries()) {
				const [text, background] = await swatches
					.nth(index)
					.evaluate((el) => [getComputedStyle(el).color, getComputedStyle(el).backgroundColor]);
				expect(background, `${name} (colour ${index + 1})`).toBe(colour);
				expect(contrast(rgb(text!), rgb(background!))).toBeGreaterThanOrEqual(4.5);
			}
		});
	}

	test('the five sizes are 20, 28, 32, 40 and 56 px, round then square', async ({ page }) => {
		await open(page);
		const sizes = await page
			.locator('section')
			.first()
			.locator('[data-slot=avatar]')
			.evaluateAll((all) =>
				all.map((el) => {
					const box = el.getBoundingClientRect();
					return [Math.round(box.width), Math.round(box.height), getComputedStyle(el).borderTopLeftRadius];
				}),
			);
		expect(sizes.map(([w]) => w)).toEqual([20, 28, 32, 40, 56, 20, 28, 32, 40, 56]);
		expect(sizes.every(([w, h]) => w === h)).toBe(true);
		expect(sizes[4]![2]).not.toBe(sizes[9]![2]);
		expect(sizes[9]![2]).toBe('25%');
	});

	test('a picture that arrives late replaces the initials in the same box and moves nothing', async ({ page }) => {
		await open(page);
		const row = page.getByTestId('slow-picture');
		const avatar = row.locator('[data-slot=avatar]');
		const button = row.getByRole('button');
		const [before, buttonBefore] = [await avatar.boundingBox(), await button.boundingBox()];
		// The button's text changes with the picture, so only where it starts is compared.
		expect(await avatar.locator('img').count()).toBe(0);
		await button.click();
		await expect(avatar.locator('img')).toHaveCount(1);
		expect(await avatar.boundingBox()).toEqual(before);
		const buttonAfter = await button.boundingBox();
		expect([buttonAfter!.x, buttonAfter!.y, buttonAfter!.height]).toEqual([
			buttonBefore!.x,
			buttonBefore!.y,
			buttonBefore!.height,
		]);
		await page.getByRole('button', { name: 'Remove the picture' }).click();
		await expect(avatar.locator('img')).toHaveCount(0);
		expect(await avatar.boundingBox()).toEqual(before);
	});

	test('changing the picture (each one served late) never paints the old picture beside the initials', async ({
		page,
	}) => {
		await page.route('**/late-picture-*.svg', async (route) => {
			await new Promise((resolve) => setTimeout(resolve, 400));
			await route.continue();
		});
		await open(page);
		const box = page.getByTestId('changing-picture');
		await expect(box.locator('img')).toHaveCount(1);
		const frames = await box.evaluate(async (root) => {
			const avatar = root.querySelector('[data-slot=avatar]')!;
			const seen: boolean[] = [];
			let running = true;
			const watch = () => {
				seen.push(avatar.querySelector('img') !== null && avatar.querySelector('[data-slot=avatar-fallback]') !== null);
				if (running) {
					requestAnimationFrame(watch);
				}
			};
			watch();
			root.querySelector('button')!.click();
			await new Promise((resolve) => setTimeout(resolve, 1200));
			running = false;
			return seen;
		});
		expect(frames.length).toBeGreaterThan(30);
		expect(frames.filter(Boolean)).toHaveLength(0);
		await expect(box.locator('img')).toHaveCount(1);
		expect(await box.locator('img').getAttribute('src')).toBe('/late-picture-2.svg');
	});

	test('the initials sit in the middle of the box, trimmed on the text', async ({ page }) => {
		await open(page);
		const text = page
			.locator('section', { hasText: 'Sizes:' })
			.locator('[data-slot=avatar]')
			.nth(4)
			.locator('span span');
		expect(await text.evaluate((el) => getComputedStyle(el).getPropertyValue('text-box-trim'))).toBe('trim-both');
	});

	test('an icon tile takes the colour of its className and keeps the whole box', async ({ page }) => {
		await open(page);
		const tile = page.locator('section', { hasText: 'Picture, broken picture' }).locator('[data-slot=avatar]').nth(5);
		const icon = tile.locator('[aria-hidden=true]');
		expect(await icon.evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe('rgb(100, 100, 108)');
		const [outer, inner] = [await tile.boundingBox(), await icon.boundingBox()];
		expect(inner!.width).toBe(outer!.width);
	});

	test('a broken picture leaves the initials in a box of the same size', async ({ page }) => {
		await open(page);
		await page.waitForTimeout(500);
		const broken = page
			.locator('section', { hasText: 'Picture, broken picture' })
			.locator('[data-slot=avatar]')
			.filter({ hasText: 'HS' });
		expect(await broken.locator('img').count()).toBe(0);
		expect((await broken.boundingBox())!.width).toBe(40);
	});

	test('beside its name an avatar is hidden from screen readers; alone it is one named image', async ({ page }) => {
		await open(page);
		const named = page.getByRole('img', { name: 'Mia Dupont' });
		await expect(named).toHaveCount(1);
		expect(await page.getByRole('img').count()).toBe(1);
	});

	test('names that are empty, spaces, an emoji or non Latin show something readable', async ({ page }) => {
		await open(page);
		for (const initials of ['?', '山太', 'مع', '😀P', '👨‍👩‍👧F', 'ÉÑ', 'LB', 'TI']) {
			await expect(page.getByText(initials, { exact: true }).first()).toBeVisible();
		}
	});

	test('100 rows: each row keeps its 32 px avatar and the name is cut, not the avatar', async ({ page }) => {
		await open(page);
		const rows = page.getByTestId('list-100').locator('[data-slot=avatar]');
		expect(await rows.count()).toBe(100);
		const widths = await rows.evaluateAll((all) => all.map((el) => Math.round(el.getBoundingClientRect().width)));
		expect(new Set(widths)).toEqual(new Set([32]));
	});
});
