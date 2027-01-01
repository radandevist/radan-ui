import { expect, type Page, test } from '@playwright/test';

// Boxes and radio rows in a menu of actions, in a real browser. Page: apps/catalog/pages/responsive-menu.page.tsx
// (Filters: a slow parent that keeps its choice in the address; CountedBoxes: 0, 1, 3 and 100 boxes).
const desktop = { width: 1280, height: 800 };
const phone = { width: 390, height: 844 };

const open = async (page: Page, size: typeof desktop, search = '') => {
	await page.setViewportSize(size);
	await page.goto(`/?page=responsive-menu&fixtures${search}`);
	await page.evaluate(() => document.fonts.ready);
};
const surface = (page: Page) => page.locator('[data-slot=responsive-menu-content]');
const text = (page: Page, id: string) => page.getByTestId(id).innerText();

for (const [name, size] of [
	['computer (dropdown)', desktop],
	['phone (sheet)', phone],
] as const) {
	const box = size === desktop ? 'menuitemcheckbox' : 'checkbox';
	const radio = size === desktop ? 'menuitemradio' : 'radio';
	test.describe(name, () => {
		test('ten quick presses are ten changes with a slow parent, none lost, and the address follows', async ({
			page,
		}) => {
			await open(page, size);
			await page.getByRole('button', { name: 'Statuts' }).click();
			await page.waitForTimeout(500);
			const sent = page.getByTestId('status-sent');
			for (let i = 0; i < 10; i += 1) {
				await sent.click({ delay: 0 });
			}
			await page.waitForTimeout(400);
			expect(await text(page, 'changes')).toBe('10');
			await expect(sent).toHaveAttribute('aria-checked', 'false');
			await sent.click();
			await page.waitForTimeout(200);
			await expect(sent).toHaveAttribute('aria-checked', 'true');
			expect(new URL(page.url()).searchParams.get('status')).toBe('sent');
			// Still open: a box never closes the menu.
			await expect(surface(page)).toHaveCount(1);
		});

		test('the choice comes back from the address', async ({ page }) => {
			await open(page, size, '&status=paid,draft');
			await page.getByRole('button', { name: 'Statuts' }).click();
			await page.waitForTimeout(500);
			await expect(page.getByTestId('status-paid')).toHaveAttribute('aria-checked', 'true');
			await expect(page.getByTestId('status-draft')).toHaveAttribute('aria-checked', 'true');
			await expect(page.getByTestId('status-sent')).toHaveAttribute('aria-checked', 'false');
			await expect(page.getByRole(box, { name: 'Tous les statuts' })).toHaveAttribute('aria-checked', 'false');
		});

		test('« All » is exclusive: ticked when nothing else is, a press on it clears the others', async ({ page }) => {
			await open(page, size);
			await page.getByRole('button', { name: 'Statuts' }).click();
			await page.waitForTimeout(500);
			const all = page.getByRole(box, { name: 'Tous les statuts' });
			await expect(all).toHaveAttribute('aria-checked', 'true');
			await page.getByTestId('status-draft').click();
			await page.getByTestId('status-paid').click();
			await page.waitForTimeout(250);
			await expect(all).toHaveAttribute('aria-checked', 'false');
			await all.click();
			await page.waitForTimeout(250);
			await expect(all).toHaveAttribute('aria-checked', 'true');
			await expect(page.getByTestId('status-draft')).toHaveAttribute('aria-checked', 'false');
			// Pressed while ticked, it stays ticked.
			await all.click();
			await page.waitForTimeout(250);
			await expect(all).toHaveAttribute('aria-checked', 'true');
		});

		test('a screen reader finds the state in the role, and a disabled box is read with its reason', async ({
			page,
		}) => {
			await open(page, size, '&status=sent');
			await page.getByRole('button', { name: 'Statuts' }).click();
			await page.waitForTimeout(500);
			await expect(page.getByRole(box, { name: 'sent', checked: true })).toHaveCount(1);
			const archived = page.getByRole(box, { name: /archived/ });
			await expect(archived).toHaveAttribute('aria-disabled', 'true');
			await expect(archived).toHaveAccessibleDescription('Réservé aux administrateurs');
			await archived.click({ force: true });
			await page.waitForTimeout(150);
			await expect(archived).toHaveAttribute('aria-checked', 'false');
		});

		test('a held Enter or Space ticks a box once, not once per repeat', async ({ page }) => {
			await open(page, size);
			await page.getByRole('button', { name: 'Statuts' }).click();
			await page.waitForTimeout(500);
			for (const key of ['Enter', 'Space']) {
				const before = Number(await text(page, 'changes'));
				await page.getByTestId('status-sent').focus();
				for (let i = 0; i < 8; i += 1) {
					await page.keyboard.down(key);
					await page.waitForTimeout(30);
				}
				await page.keyboard.up(key);
				await page.waitForTimeout(300);
				expect(Number(await text(page, 'changes')) - before, key).toBe(1);
			}
		});

		test('Escape and a press outside close a menu of boxes, with the focus back on the trigger', async ({ page }) => {
			await open(page, size);
			const trigger = page.getByRole('button', { name: 'Statuts' });
			await trigger.click();
			await page.waitForTimeout(500);
			await page.getByTestId('status-draft').click();
			await page.keyboard.press('Escape');
			await page.waitForTimeout(500);
			await expect(surface(page)).toHaveCount(0);
			await expect(trigger).toBeFocused();
			await trigger.click();
			await page.waitForTimeout(500);
			await page.mouse.click(size === desktop ? 1200 : 190, size === desktop ? 700 : 60);
			await page.waitForTimeout(500);
			await expect(surface(page)).toHaveCount(0);
		});

		test('a radio row in the menu changes the value once and closes', async ({ page }) => {
			await open(page, size);
			await page.getByRole('button', { name: 'Statuts' }).click();
			await page.waitForTimeout(500);
			await expect(page.getByRole(radio, { name: 'Français' })).toHaveAttribute('aria-checked', 'true');
			await page.getByRole(radio, { name: 'English' }).click();
			await page.waitForTimeout(500);
			expect(await text(page, 'picked')).toContain('/ en');
			await expect(surface(page)).toHaveCount(0);
		});

		test('100 boxes scroll, and the list keeps its place at each press', async ({ page }) => {
			await open(page, size);
			await page.getByRole('button', { name: '100 boxes' }).click();
			await page.waitForTimeout(600);
			const rows = page.getByRole(box);
			await expect(rows).toHaveCount(100);
			const scrollTop = () =>
				page.evaluate(() => {
					let node = document.querySelector('[data-slot=responsive-menu-checkbox-item]')?.parentElement ?? null;
					while (node && node.scrollHeight <= node.clientHeight + 1) {
						node = node.parentElement;
					}
					return node?.scrollTop ?? -1;
				});
			await rows.nth(60).scrollIntoViewIfNeeded();
			await page.waitForTimeout(200);
			const top = await scrollTop();
			expect(top).toBeGreaterThan(200);
			for (const index of [60, 61, 60]) {
				await rows.nth(index).click();
				await page.waitForTimeout(150);
				expect(await scrollTop()).toBe(top);
			}
			await expect(rows.nth(61)).toHaveAttribute('aria-checked', 'true');
			await expect(rows.nth(60)).toHaveAttribute('aria-checked', 'false');
		});
	});
}

test('phone: dragging the sheet down closes a menu of boxes', async ({ page }) => {
	await open(page, phone);
	await page.getByRole('button', { name: 'Statuts' }).click();
	await page.waitForTimeout(600);
	await page.getByTestId('status-sent').click();
	const popup = await surface(page).boundingBox();
	// The handle at the top of the sheet.
	const x = (popup?.x ?? 0) + (popup?.width ?? 0) / 2;
	const y = (popup?.y ?? 0) + 6;
	await page.mouse.move(x, y);
	await page.mouse.down();
	await page.mouse.move(x, y + 150, { steps: 8 });
	await page.mouse.move(x, y + 400, { steps: 8 });
	await page.mouse.up();
	await page.waitForTimeout(700);
	await expect(surface(page)).toHaveCount(0);
});

test('forced colours: the box of a row keeps a visible edge and tick', async ({ page }) => {
	await page.emulateMedia({ forcedColors: 'active' });
	await open(page, phone, '&status=sent');
	await page.getByRole('button', { name: 'Statuts' }).click();
	await page.waitForTimeout(600);
	const border = (id: string) =>
		page
			.getByTestId(id)
			.locator('[data-slot=responsive-menu-checkbox]')
			.evaluate((el) => getComputedStyle(el).borderTopColor);
	const sent = await border('status-sent');
	const draft = await border('status-draft');
	// A ticked box and an empty one differ, and neither edge is transparent.
	expect(sent).not.toBe('rgba(0, 0, 0, 0)');
	expect(draft).not.toBe('rgba(0, 0, 0, 0)');
	await expect(page.getByTestId('status-sent').locator('[data-slot=responsive-menu-checkbox] svg')).toHaveCount(1);
	await expect(page.getByTestId('status-draft').locator('[data-slot=responsive-menu-checkbox] svg')).toHaveCount(0);
});

test('phone: a tap on a box or a radio row while the sheet slides away after a swipe changes nothing', async ({
	page,
}) => {
	for (const gap of [0, 30, 80, 150]) {
		await open(page, phone);
		await page.getByRole('button', { name: 'Statuts' }).click();
		await page.waitForTimeout(600);
		const place = async (role: 'checkbox' | 'radio', name: RegExp) => {
			const box = await page.getByRole(role, { name }).boundingBox();
			return [(box?.x ?? 0) + 40, (box?.y ?? 0) + (box?.height ?? 0) / 2] as const;
		};
		const draft = await place('checkbox', /draft/);
		const english = await place('radio', /English/);
		const popup = await surface(page).boundingBox();
		const x = (popup?.x ?? 0) + (popup?.width ?? 0) / 2;
		const y = (popup?.y ?? 0) + 6;
		const before = Number(await text(page, 'changes'));
		await page.mouse.move(x, y);
		await page.mouse.down();
		await page.mouse.move(x, y + 70, { steps: 3 });
		await page.mouse.up();
		await page.waitForTimeout(gap);
		await page.mouse.click(...draft);
		await page.mouse.click(...english);
		await page.waitForTimeout(700);
		expect(Number(await text(page, 'changes')), `box, gap ${gap} ms`).toBe(before);
		expect(await text(page, 'picked'), `radio, gap ${gap} ms`).not.toContain('/ en');
		await page.reload();
	}
});

test('phone: rows take no press while the sheet leaves, for a radio row and a box', async ({ page }) => {
	for (const gap of [30, 60, 100]) {
		await open(page, phone);
		await page.getByRole('button', { name: 'Statuts' }).click();
		await page.waitForTimeout(600);
		const at = async (name: RegExp) => {
			const box = await page
				.getByRole(name.source.includes('Fran') || name.source.includes('English') ? 'radio' : 'checkbox', { name })
				.boundingBox();
			return [(box?.x ?? 0) + 40, (box?.y ?? 0) + (box?.height ?? 0) / 2] as const;
		};
		const english = await at(/English/);
		const french = await at(/Fran/);
		// A double tap on a radio row: the second tap lands on the row that slid under the finger.
		await page.mouse.click(...english);
		await page.waitForTimeout(gap);
		await page.mouse.click(...french);
		await page.waitForTimeout(700);
		expect(await text(page, 'picked'), `radio, gap ${gap} ms`).toContain('/ en');
		// A tap just after the backdrop, where a box was.
		await page.getByRole('button', { name: 'Statuts' }).click();
		await page.waitForTimeout(600);
		const draft = await at(/draft/);
		const before = Number(await text(page, 'changes'));
		await page.mouse.click(190, 60);
		await page.waitForTimeout(gap);
		await page.mouse.click(...draft);
		await page.waitForTimeout(500);
		expect(Number(await text(page, 'changes')), `box, gap ${gap} ms`).toBe(before);
		await page.reload();
	}
});
