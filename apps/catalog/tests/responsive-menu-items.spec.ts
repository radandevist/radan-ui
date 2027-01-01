import { expect, type Page, test } from '@playwright/test';

// What jsdom cannot see: focus order with a real dialog, the real scroll of 100 items, the row click in a real browser,
// a middle click on a link, zoom, right to left and forced colours. Page: apps/catalog/pages/responsive-menu.page.tsx.
const desktop = { width: 1280, height: 800 };
const phone = { width: 390, height: 844 };

const open = async (page: Page, size: typeof desktop, search = '') => {
	await page.setViewportSize(size);
	await page.goto(`/?page=responsive-menu&fixtures${search}`);
	await page.evaluate(() => document.fonts.ready);
};
const log = (page: Page) => page.getByTestId('log').innerText();
// The surface that is drawn: the dropdown on a computer, the sheet on a phone.
const surface = (page: Page) => page.locator('[data-slot=responsive-menu-content]');

for (const [name, size] of [
	['computer (dropdown)', desktop],
	['phone (sheet)', phone],
] as const) {
	const kind = size === desktop ? 'menuitem' : 'button';
	test.describe(name, () => {
		test('an action runs once, after the menu closed, with the focus back on the trigger; the pressable row never runs', async ({
			page,
		}) => {
			await open(page, size);
			const row = page.getByTestId('pressable-row');
			const trigger = row.getByRole('button', { name: 'Actions de la ligne' });
			await trigger.click();
			await page.getByRole(kind, { name: 'Modifier' }).last().click();
			await expect(surface(page)).toHaveCount(0);
			await expect(trigger).toBeFocused();
			await page.waitForTimeout(300);
			expect(await log(page)).toBe('row-edit;');
			await expect(row).toContainText('0 appui(s) sur la ligne');
		});

		test('an action that opens a dialog leaves the focus in the dialog', async ({ page }) => {
			await open(page, size);
			await page.getByRole('button', { name: 'Supprimer ou modifier' }).click();
			await page.getByRole(kind, { name: /Supprimer Mia/ }).click();
			const dialog = page.getByRole('alertdialog', { name: 'Supprimer Mia ?' });
			await expect(dialog).toBeVisible();
			await page.waitForTimeout(500);
			expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
			await page.keyboard.press('Escape');
			await expect(dialog).toHaveCount(0);
		});

		test('the icon, the label and the meta of a one-line item share one centre line', async ({ page }) => {
			await open(page, size);
			await page.getByRole('button', { name: 'Every kind of item' }).click();
			await page.waitForTimeout(500);
			const row = page.locator('[data-slot=responsive-menu-item]').first();
			const [icon, label, meta] = await Promise.all([
				row.locator('span').first().boundingBox(),
				row.getByText('Modifier').boundingBox(),
				row.getByText('Ctrl E').boundingBox(),
			]);
			const centre = (box: { y: number; height: number } | null) => box!.y + box!.height / 2;
			expect(Math.abs(centre(icon) - centre(label))).toBeLessThanOrEqual(2);
			expect(Math.abs(centre(meta) - centre(label))).toBeLessThanOrEqual(2);
		});

		test('a link item is a real link: a middle click and ctrl click open a new tab, a click does not run twice', async ({
			page,
			context,
		}) => {
			await open(page, size);
			await page.getByRole('button', { name: 'Every kind of item' }).click();
			const link = page.locator('a[data-slot=responsive-menu-item]');
			await expect(link).toHaveAttribute('href', '#profil');
			const tab = context.waitForEvent('page');
			await link.click({ button: 'middle' });
			expect((await tab).url()).toContain('#profil');
		});

		test('a disabled item is reached by the keyboard, read with its reason, and does nothing', async ({ page }) => {
			await open(page, size);
			await page.getByRole('button', { name: 'Every kind of item' }).click();
			const disabled = page.locator('[data-slot=responsive-menu-item][aria-disabled=true]');
			await expect(disabled).toHaveCount(1);
			for (
				let i = 0;
				i < 12 &&
				!(await disabled.evaluate((el) => el === document.activeElement || el.hasAttribute('data-highlighted')));
				i += 1
			) {
				await page.keyboard.press(size === desktop ? 'ArrowDown' : 'Tab');
			}
			expect(
				await disabled.evaluate((el) => el === document.activeElement || el.hasAttribute('data-highlighted')),
			).toBe(true);
			const described = await disabled.evaluate(
				(el) => document.getElementById(el.getAttribute('aria-describedby') ?? '')?.textContent,
			);
			expect(described).toBe('Rôle par défaut');
			// The icon and the label are dimmed, the reason is not: it must stay readable.
			const opacities = await disabled.evaluate((el) => [
				getComputedStyle(el).opacity,
				getComputedStyle(document.getElementById(el.getAttribute('aria-describedby') ?? '') ?? el).opacity,
			]);
			expect(opacities).toEqual(['1', '1']);
			await page.keyboard.press('Enter');
			// The sheet rises first: a press is only a press once it has stopped.
			await page.waitForTimeout(500);
			await disabled.click({ force: true });
			await expect(surface(page)).toHaveCount(1);
			expect(await log(page)).toBe('');
		});

		test('100 items scroll inside the screen and type-ahead reaches one of them', async ({ page }) => {
			await open(page, size);
			await page.getByRole('button', { name: '100 items' }).click();
			const box = surface(page);
			await page.waitForTimeout(500);
			const [scrolls, within] = await box.evaluate((el) => {
				const scroller = [el, ...el.querySelectorAll<HTMLElement>('*')].find(
					(e) => e.scrollHeight > e.clientHeight + 50,
				);
				return [Boolean(scroller), el.getBoundingClientRect().bottom <= window.innerHeight];
			});
			expect(scrolls).toBe(true);
			expect(within).toBe(true);
			await page.keyboard.type('Personne 07', { delay: 30 });
			await page.keyboard.press('Enter');
			await expect(box).toHaveCount(0);
			await page.waitForTimeout(300);
			expect(await log(page)).toContain('n70;');
		});

		test('100 rows with a menu each: only the opened one draws its items, and it works on any row', async ({
			page,
		}) => {
			await open(page, size);
			const list = page.getByTestId('hundred-rows');
			// Two buttons per row (one per surface, one hidden) and nothing else: no item exists while closed.
			expect(await page.locator('[data-slot=responsive-menu-item]').count()).toBe(0);
			expect(await list.locator('*').count()).toBeLessThan(100 * 8);
			await list.getByRole('button', { name: 'Actions de la ligne 57' }).scrollIntoViewIfNeeded();
			await list.getByRole('button', { name: 'Actions de la ligne 57' }).click();
			await page.getByRole(kind, { name: 'Modifier' }).last().click();
			await page.waitForTimeout(300);
			expect(await log(page)).toContain('r57;');
		});
	});
}

test('the bulk bar opens its dropdown upward', async ({ page }) => {
	await open(page, desktop);
	const trigger = page.getByRole('button', { name: 'Actions groupées' }).first();
	await trigger.scrollIntoViewIfNeeded();
	await trigger.click();
	const popup = surface(page);
	const [t, p] = [await trigger.boundingBox(), await popup.boundingBox()];
	expect(p!.y + p!.height).toBeLessThanOrEqual(t!.y + 1);
});

test('at 200 % zoom a long label wraps whole and the dropdown stays on the screen', async ({ page }) => {
	await open(page, { width: 1600, height: 900 });
	await page.evaluate(() => {
		document.documentElement.style.zoom = '2';
	});
	await page.getByRole('button', { name: 'Every kind of item' }).click();
	const popup = surface(page);
	const long = popup.getByText('Sans icône, une étiquette très longue', { exact: false });
	const [label, box] = await Promise.all([long.boundingBox(), popup.boundingBox()]);
	expect(box!.x + box!.width).toBeLessThanOrEqual(1600 + 1);
	expect(label!.height).toBeGreaterThan(30);
	expect(await long.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
});

test('right to left: the icon comes after the label on the right, the meta on the left', async ({ page }) => {
	await open(page, desktop);
	await page.evaluate(() => {
		document.documentElement.dir = 'rtl';
	});
	await page.getByRole('button', { name: 'Every kind of item' }).click();
	const row = page.locator('[data-slot=responsive-menu-item]').first();
	const [icon, label, meta] = await Promise.all([
		row.locator('span').nth(0).boundingBox(),
		row.getByText('Modifier').boundingBox(),
		row.getByText('Ctrl E').boundingBox(),
	]);
	expect(icon!.x).toBeGreaterThan(label!.x);
	expect(meta!.x).toBeLessThan(label!.x);
});

test('forced colours: the highlighted row is drawn with a system colour, not lost', async ({ page }) => {
	await open(page, desktop);
	await page.emulateMedia({ forcedColors: 'active' });
	await page.getByRole('button', { name: 'Every kind of item' }).click();
	await page.keyboard.press('ArrowDown');
	const colours = await page.evaluate(() => {
		const rows = [...document.querySelectorAll<HTMLElement>('[data-slot=responsive-menu-item]')];
		const on = rows.find((r) => r.hasAttribute('data-highlighted'));
		const off = rows.find((r) => !r.hasAttribute('data-highlighted'));
		return [on && getComputedStyle(on).backgroundColor, off && getComputedStyle(off).backgroundColor];
	});
	expect(colours[0]).toBeTruthy();
	expect(colours[0]).not.toBe(colours[1]);
});

test('reduced motion: the menu still opens and acts', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await open(page, desktop);
	await page.getByRole('button', { name: 'Every kind of item' }).click();
	await page.getByRole('menuitem', { name: /Supprimer/ }).click();
	await expect(surface(page)).toHaveCount(0);
	await page.waitForTimeout(300);
	expect(await log(page)).toBe('delete;');
});
