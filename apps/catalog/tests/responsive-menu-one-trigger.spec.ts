import { expect, type Page, test } from '@playwright/test';

// The one trigger, in a real browser. Page: apps/catalog/pages/responsive-menu.page.tsx (?fixtures).
const desktop = { width: 1280, height: 800 };
const phone = { width: 390, height: 844 };

const open = async (page: Page, size: typeof desktop, reduced = false) => {
	await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
	await page.setViewportSize(size);
	await page.goto('/?page=responsive-menu&fixtures');
	await page.evaluate(() => document.fonts.ready);
};
const surface = (page: Page) => page.locator('[data-slot=responsive-menu-content]');
const log = (page: Page) => page.getByTestId('log').innerText();

test("a trigger wider than its menu, fixed 16 px from the window's edge: the menu stays on its right side", async ({
	page,
}) => {
	await open(page, desktop);
	const trigger = page.getByRole('button', { name: /Marie-Charlotte de La Tour/ });
	await trigger.click();
	const menu = surface(page);
	await expect(menu).toBeVisible();
	const t = (await trigger.boundingBox())!;
	const m = (await menu.boundingBox())!;
	// The page has a scrollbar, so less than 16 px of room: the menu must not flip to the trigger's left edge.
	expect(t.x + t.width).toBeGreaterThan(desktop.width - 40);
	expect(m.x).toBeGreaterThan(t.x + 100);
	expect(m.x + m.width).toBeLessThanOrEqual(desktop.width - 16);
});

test('press, drag, release on an item acts, as in a native menu', async ({ page }) => {
	await open(page, desktop);
	const trigger = page.getByRole('button', { name: 'Actions groupées' });
	await trigger.scrollIntoViewIfNeeded();
	const box = (await trigger.boundingBox())!;
	await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
	await page.mouse.down();
	await expect(surface(page)).toBeVisible();
	await page.waitForTimeout(300);
	const item = page.getByRole('menuitem', { name: 'Exporter' });
	const ib = (await item.boundingBox())!;
	await page.mouse.move(ib.x + ib.width / 2, ib.y + ib.height / 2, { steps: 8 });
	await page.mouse.up();
	await expect(surface(page)).toHaveCount(0);
	expect(await log(page)).toContain('export;');
});

test('one trigger, the same element: arrows, Enter and Space open it, aria follows', async ({ page }) => {
	await open(page, desktop);
	const trigger = page.getByRole('button', { name: 'Supprimer ou modifier' });
	await expect(page.getByRole('button', { name: 'Supprimer ou modifier' })).toHaveCount(1);
	await expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
	await expect(trigger).toHaveAttribute('aria-expanded', 'false');
	for (const key of ['ArrowDown', 'ArrowUp', 'Enter', ' ']) {
		await trigger.focus();
		await page.keyboard.press(key);
		await expect(surface(page)).toBeVisible();
		await expect(trigger).toHaveAttribute('aria-expanded', 'true');
		const controls = await trigger.getAttribute('aria-controls');
		expect(controls).toBeTruthy();
		await expect(
			page.locator(`[id="${controls}"] [role=menuitem], #${controls} [role=menuitem]`).first(),
		).toBeAttached();
		if (key.startsWith('Arrow')) {
			const which = key === 'ArrowDown' ? 'Une action simple' : 'Supprimer Mia…';
			await expect(page.getByRole('menuitem', { name: which })).toBeFocused();
		}
		await page.keyboard.press('Escape');
		await expect(surface(page)).toHaveCount(0);
		await expect(trigger).toBeFocused();
	}
});

test('a phone: the same trigger opens the sheet, expanded and controlled, Escape and the backdrop close it', async ({
	page,
}) => {
	await open(page, phone);
	// While the sheet is open the page behind it is hidden from the accessibility tree: find the trigger by its slot.
	const trigger = page.locator('[data-slot=responsive-menu-trigger]', { hasText: 'Supprimer ou modifier' });
	await expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
	await trigger.click();
	const sheet = page.getByRole('dialog', { name: 'Mia' });
	await expect(sheet).toBeVisible();
	await expect(trigger).toHaveAttribute('aria-expanded', 'true');
	expect(await trigger.getAttribute('aria-controls')).toBe(await sheet.getAttribute('id'));
	await page.keyboard.press('Escape');
	await expect(sheet).toHaveCount(0);
	await expect(trigger).toBeFocused();
	await trigger.click();
	await expect(sheet).toBeVisible();
	await page.mouse.click(195, 40);
	await expect(sheet).toHaveCount(0);
	await expect(trigger).toBeFocused();
});

test('the window crossing md while open: the menu closes, the focus is on the one trigger', async ({ page }) => {
	await open(page, desktop);
	const trigger = page.getByRole('button', { name: 'Supprimer ou modifier' });
	await trigger.click();
	await expect(surface(page)).toBeVisible();
	await page.setViewportSize(phone);
	await expect(surface(page)).toHaveCount(0);
	await expect(trigger).toBeFocused();
	await expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
	await trigger.click();
	await expect(page.getByRole('dialog', { name: 'Mia' })).toBeVisible();
	await page.setViewportSize(desktop);
	await expect(surface(page)).toHaveCount(0);
	await expect(trigger).toBeFocused();
	await expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
});

test('reduced motion: the sheet opens and is gone at once when closed', async ({ page }) => {
	await open(page, phone, true);
	await page.getByRole('button', { name: 'Supprimer ou modifier' }).click();
	await expect(surface(page)).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(surface(page)).toHaveCount(0, { timeout: 500 });
});

test('the sheet is mounted at the press and gone after closing, the dropdown is not there on a phone', async ({
	page,
}) => {
	await open(page, phone);
	expect(await page.locator('[data-slot=responsive-menu-trigger]').count()).toBeGreaterThan(1);
	await expect(surface(page)).toHaveCount(0);
	await page.getByRole('button', { name: 'Supprimer ou modifier' }).click();
	await expect(page.locator('[data-mode=sheet]')).toHaveCount(1);
	await expect(page.locator('[data-mode=dropdown]')).toHaveCount(0);
});

test('a menu inside a drawer: it opens, Escape closes the menu only, the focus returns to its trigger', async ({
	page,
}) => {
	for (const size of [desktop, phone]) {
		await open(page, size);
		await page.getByRole('button', { name: 'Ouvrir le tiroir' }).click();
		const drawer = page.getByRole('dialog', { name: 'Tiroir', exact: true });
		await expect(drawer).toBeVisible();
		const trigger = page.getByRole('button', { name: 'Menu du tiroir' });
		await trigger.click();
		await expect(page.locator('[data-slot=responsive-menu-content]')).toBeVisible();
		await page.keyboard.press('Escape');
		await expect(page.locator('[data-slot=responsive-menu-content]')).toHaveCount(0);
		await expect(drawer).toBeVisible();
		await expect(trigger).toBeFocused();
		await trigger.click();
		await page.getByText('Action du tiroir').click();
		await expect(page.getByTestId('log')).toContainText('drawer-item;');
		await expect(drawer).toBeVisible();
	}
});
