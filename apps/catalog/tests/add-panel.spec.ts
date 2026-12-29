import { expect, type Locator, type Page, test } from '@playwright/test';

// The accepted look, measured: what lines up, what never grows, what keeps its size, in a real browser, from a phone to a desktop.
const open = async (page: Page, scenario: string, size = { width: 1920, height: 1080 }) => {
	await page.setViewportSize(size);
	await page.goto('/?page=add-panel');
	await page.evaluate(() => document.fonts.ready);
	await page.locator(`[data-demo=${scenario}]`).getByRole('button').first().click();
	const panel = page.getByRole('dialog', { name: 'Add members' });
	await expect(panel).toBeVisible();
	// The entering slide lasts 320 ms.
	await page.waitForTimeout(600);
	return panel;
};
const box = async (locator: Locator) => (await locator.boundingBox())!;
const rows = (page: Page) => page.locator('[data-slot=add-panel] ul button');
const phone = { width: 390, height: 844 };

for (const [name, size] of [
	['a computer', { width: 1920, height: 1080 }],
	['a phone', phone],
] as const) {
	test(`${name}: pictures start on the left edge of the search box, icons and text buttons end on its right edge`, async ({
		page,
	}) => {
		const panel = await open(page, 'many', size);
		const field = await box(panel.locator('label').first());
		const first = rows(page).first();
		const picture = await box(first.locator('span[aria-hidden]').first());
		const icon = await box(first.locator('span[aria-hidden]').last());
		const chooseAll = await box(panel.getByRole('button', { name: 'Choose all' }));
		expect(picture.x).toBeCloseTo(field.x, 0);
		expect(icon.x + icon.width).toBeCloseTo(field.x + field.width, 0);
		expect(chooseAll.x + chooseAll.width).toBeCloseTo(field.x + field.width, 0);
		await panel.getByRole('button', { name: 'Choose all' }).click();
		const removeAll = await box(panel.getByRole('button', { name: 'Remove all' }));
		expect(removeAll.x + removeAll.width).toBeCloseTo(field.x + field.width, 0);
	});
}

test('a phone: every control is 44 px high or more', async ({ page }) => {
	const panel = await open(page, 'many', phone);
	await panel.getByRole('button', { name: 'Choose all' }).click();
	for (const control of [
		rows(page).first(),
		panel.getByRole('button', { name: 'Cancel' }),
		panel.getByRole('button', { name: 'Add 98 people' }),
		panel.locator('label').first(),
	]) {
		expect((await box(control)).height).toBeGreaterThanOrEqual(44);
	}
	// The icon of a row, the chips and the text buttons reach 44 px through their hit band (the chip's `before:` box).
	expect((await box(rows(page).first().locator('span[aria-hidden]').last())).height).toBeGreaterThanOrEqual(44);
	const bands = await panel.locator('button.relative').evaluateAll((buttons) =>
		buttons
			.map((button) => getComputedStyle(button, '::before'))
			.filter((before) => before.content !== 'none')
			.map((before) => Number.parseFloat(before.height)),
	);
	expect(bands.length).toBeGreaterThan(0);
	for (const band of bands) {
		expect(band).toBeGreaterThanOrEqual(44);
	}
});

test('100 choices stay on ONE line and the drawer does not grow', async ({ page }) => {
	const panel = await open(page, 'many');
	await rows(page).nth(0).click();
	await rows(page).nth(2).click();
	await rows(page).nth(4).click();
	const small = await box(panel);
	const lineOf = async () => {
		const tops = await panel
			.locator('button')
			.evaluateAll((buttons) =>
				buttons
					.filter((button) => /^Remove |^Show my/.test(button.getAttribute('aria-label') ?? ''))
					.map((button) => Math.round(button.getBoundingClientRect().top)),
			);
		return new Set(tops).size;
	};
	expect(await lineOf()).toBe(1);
	await panel.getByRole('button', { name: 'Choose all' }).click();
	expect(await lineOf()).toBe(1);
	await expect(panel.getByRole('button', { name: 'Show my choices' })).toHaveText('+96');
	const big = await box(panel);
	expect(big.height).toBe(small.height);
	expect(big.width).toBe(small.width);
	// « +96 » shows only the choices.
	await panel.getByRole('button', { name: 'Show my choices' }).click();
	await expect(panel.getByText('My choices')).toBeVisible();
	await expect(rows(page).first()).toBeVisible();
});

test('the list is cut at 100, says so, and choices are kept when the search changes', async ({ page }) => {
	const panel = await open(page, 'many');
	await expect(panel.getByText('First 100 people out of 250')).toBeVisible();
	expect(await rows(page).count()).toBe(100);
	await rows(page).nth(0).click();
	await panel.getByRole('textbox').fill('zoe');
	await expect(panel.getByText(/people found/)).toBeVisible();
	expect(await rows(page).count()).toBeLessThan(100);
	await expect(panel.getByRole('button', { name: /Remove Mia Dupont/ })).toBeVisible();
	await panel.getByRole('textbox').fill('zzzz');
	await expect(panel.getByText('No person found')).toBeVisible();
});

test('the confirmation keeps its size whatever the number, its buttons stay in sight', async ({ page }) => {
	const panel = await open(page, 'many');
	const confirmed = async (count: number) => {
		await panel
			.getByRole('button', { name: 'Remove all' })
			.click({ timeout: 1000 })
			.catch(() => undefined);
		for (let index = 0; index < count; index++) {
			await page.locator('[data-slot=add-panel] ul button:enabled').nth(index).click();
		}
		await panel.getByRole('button', { name: new RegExp(`^Add ${count} people`) }).click();
		const dialog = page.getByRole('alertdialog');
		await expect(dialog).toBeVisible();
		await page.waitForTimeout(400);
		const size = await box(dialog);
		await expect(dialog.getByRole('button', { name: /^Add \d+ people/ })).toBeInViewport();
		await dialog.getByRole('button', { name: 'Back' }).click();
		await expect(dialog).toBeHidden();
		return size;
	};
	const ten = await confirmed(10);
	const twenty = await confirmed(20);
	expect(twenty.height).toBe(ten.height);
	expect(twenty.width).toBe(ten.width);
	expect(ten.height).toBeLessThanOrEqual(1080 - 32);
});

test('keyboard: Escape closes, the focus returns to the opener; Tab stays inside', async ({ page }) => {
	await page.setViewportSize({ width: 1920, height: 1080 });
	await page.goto('/?page=add-panel');
	const opener = page.locator('[data-demo=three]').getByRole('button');
	await opener.focus();
	await page.keyboard.press('Enter');
	const panel = page.getByRole('dialog', { name: 'Add members' });
	await expect(panel.getByRole('textbox')).toBeFocused();
	// Seven stops: the cross, the search box, « Choose all », three rows, Cancel.
	for (let step = 0; step < 7; step++) {
		await page.keyboard.press('Tab');
		// Never on the page behind.
		expect(await page.evaluate(() => !!document.activeElement?.closest('[data-demo]'))).toBe(false);
	}
	await page.keyboard.press('Escape');
	await expect(panel).toBeHidden();
	await expect(opener).toBeFocused();
});

test('reduced motion: the surface only fades, quickly', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	const panel = await open(page, 'three');
	const duration = await panel.evaluate((el) => getComputedStyle(el).transitionDuration);
	expect(Number.parseFloat(duration)).toBeLessThanOrEqual(0.12);
});

test('a save partly refused keeps the refused ones chosen, with their reason', async ({ page }) => {
	const panel = await open(page, 'refused');
	await panel.getByRole('button', { name: 'Choose all' }).click();
	await panel.getByRole('button', { name: /^Add \d+ people/ }).click();
	await page
		.getByRole('alertdialog')
		.getByRole('button', { name: /^Add \d+ people/ })
		.click();
	await expect(page.getByRole('alertdialog')).toBeHidden();
	await expect(panel.getByText(/added, 5 refused/)).toBeVisible();
	await expect(panel.getByText('Already invited to another organisation').first()).toBeVisible();
	await expect(panel.getByRole('button', { name: 'Add 5 people' })).toBeVisible();
});

test('the server limit: several batches, none above it', async ({ page }) => {
	const panel = await open(page, 'limit');
	await panel.getByRole('button', { name: 'Choose all' }).click();
	await panel.getByRole('button', { name: /^Add \d+ people/ }).click();
	await page
		.getByRole('alertdialog')
		.getByRole('button', { name: /^Add \d+ people/ })
		.click();
	await expect(page.getByText('Batches sent: 20 + 20 + 20 + 20 + 18')).toBeVisible({ timeout: 8000 });
});

test('RTL: the drawer comes from the left, the icons stay at the end of the rows', async ({ page }) => {
	await page.setViewportSize({ width: 1920, height: 1080 });
	await page.goto('/?page=add-panel');
	await page.evaluate(() => document.documentElement.setAttribute('dir', 'rtl'));
	await page.locator('[data-demo=three]').getByRole('button').click();
	const panel = page.getByRole('dialog', { name: 'Add members' });
	await expect(panel).toBeVisible();
	await page.waitForTimeout(500);
	expect((await box(panel)).x).toBe(0);
	const first = await box(rows(page).first().locator('span[aria-hidden]').last());
	expect(first.x).toBeLessThan(100);
});
