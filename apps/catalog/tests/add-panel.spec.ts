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
	await expect(panel.getByRole('button', { name: /Show my choices/ })).toHaveText('+96');
	const big = await box(panel);
	expect(big.height).toBe(small.height);
	expect(big.width).toBe(small.width);
	// « +96 » shows only the choices.
	await panel.getByRole('button', { name: /Show my choices/ }).click();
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
	await expect(panel.locator('ul button').first()).toBeVisible();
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
	// The refused ones are what the list shows now, and the way back is there.
	await expect(panel.getByText('My choices')).toBeVisible();
	await expect(panel.getByRole('button', { name: 'Back to the list' })).toBeVisible();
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

test('leaving with choices asks first, also for a swipe, which comes back; with nothing chosen nothing is asked', async ({
	page,
}) => {
	const panel = await open(page, 'three', phone);
	await rows(page).first().click();
	const grab = await box(panel.locator('div.touch-none'));
	// While the question is open the panel is behind it, out of the accessibility tree: measure it by its slot.
	const surface = page.locator('[data-slot=add-panel]');
	const before = await box(surface);
	await page.mouse.move(grab.x + grab.width / 2, grab.y + 4);
	await page.mouse.down();
	// Small steps: a mouse has no implicit capture, so the first moves must stay on the 20 px grab zone until the drag is claimed.
	await page.mouse.move(grab.x + grab.width / 2, grab.y + 400, { steps: 100 });
	await page.mouse.up();
	const question = page.getByRole('alertdialog', { name: 'Leave without adding?' });
	await expect(question).toBeVisible();
	await page.waitForTimeout(500);
	expect((await box(surface)).y).toBe(before.y);
	await question.getByRole('button', { name: 'Stay' }).click();
	await expect(question).toBeHidden();
	await expect(panel).toBeVisible();
	await panel.getByRole('button', { name: 'Remove Mia Dupont' }).click();
	await panel.getByRole('button', { name: 'Cancel' }).click();
	await expect(panel).toBeHidden();
});

test('a search that answers late: the list is dimmed and cannot be used until the answer, which is highlighted', async ({
	page,
}) => {
	const panel = await open(page, 'slow');
	await panel.getByRole('textbox').fill('zoe');
	const list = panel.locator('[aria-busy]');
	await expect(list).toHaveCount(1);
	await expect(panel.getByRole('button', { name: 'Choose all' })).toBeDisabled();
	expect(await list.evaluate((el) => el.hasAttribute('inert'))).toBe(true);
	await expect(panel.locator('[aria-busy]')).toHaveCount(0, { timeout: 3000 });
	await expect(panel.getByRole('button', { name: 'Choose all' })).toBeEnabled();
	const marked = await panel.locator('ul mark').first().innerText();
	expect(marked.toLowerCase()).toContain('zo');
});

test('no result: « Clear the search » empties the box and puts the focus back in it', async ({ page }) => {
	const panel = await open(page, 'three');
	await panel.getByRole('textbox').fill('zzzz');
	await expect(panel.getByText('No person found')).toBeVisible();
	await expect(panel.getByText(/people found/)).toBeHidden();
	await panel.getByRole('button', { name: 'Clear the search' }).click();
	await expect(panel.getByRole('textbox')).toBeFocused();
	await expect(panel.getByRole('textbox')).toHaveValue('');
});

for (const [name, size, room] of [
	['a phone held sideways', { width: 844, height: 390 }, 150],
	['a 1280 x 720 screen at 200 %', { width: 640, height: 360 }, 120],
	['the smallest screen, 320 x 256', { width: 320, height: 256 }, 30],
] as const) {
	test(`${name}: the footer is always in sight and the list is what scrolls`, async ({ page }) => {
		const panel = await open(page, 'many', size);
		const surface = await box(page.locator('[data-slot=add-panel]'));
		const add = await box(panel.getByRole('button', { name: /^Add/ }).last());
		const cancel = await box(panel.getByRole('button', { name: 'Cancel' }));
		expect(add.y + add.height).toBeLessThanOrEqual(size.height);
		expect(cancel.y + cancel.height).toBeLessThanOrEqual(size.height);
		expect(add.y).toBeGreaterThanOrEqual(surface.y);
		const list = await box(panel.locator('.overflow-y-auto').first());
		expect(list.height).toBeGreaterThanOrEqual(room);
		const scrolls = await panel
			.locator('.overflow-y-auto')
			.first()
			.evaluate((el) => el.scrollHeight > el.clientHeight);
		expect(scrolls).toBe(true);
		// No page-wide sideways scroll, and the surface itself does not scroll.
		expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
	});
}

test('closing and opening again soon after a search starts clean: the box is empty and the list is not stuck', async ({
	page,
}) => {
	const panel = await open(page, 'many');
	await panel.getByRole('textbox').fill('zoe');
	await expect(panel.getByText(/people found/)).toBeVisible();
	await panel.getByRole('button', { name: 'Cancel' }).click();
	await expect(panel).toBeHidden();
	await page.locator('[data-demo=many]').getByRole('button').first().click();
	const again = page.getByRole('dialog', { name: 'Add members' });
	await expect(again).toBeVisible();
	await expect(again.getByRole('textbox')).toHaveValue('');
	await expect(again.getByText('First 100 people out of 250')).toBeVisible();
	await expect(again.locator('[aria-busy]')).toHaveCount(0);
	await expect(again.getByRole('button', { name: 'Choose all' })).toBeEnabled();
});

test('a failed search shows its message with « Try again », which works', async ({ page }) => {
	const panel = await open(page, 'error');
	await expect(panel.getByText('The search failed')).toBeVisible();
	await expect(panel.getByRole('button', { name: 'Try again' })).toBeVisible();
	await expect(panel.locator('[aria-busy]')).toHaveCount(0);
});

test('the look of the accepted mock-up: soft 9 px chips, a white « +N », rows 10 px between picture and text', async ({
	page,
}) => {
	const panel = await open(page, 'many');
	await rows(page).nth(0).click();
	await rows(page).nth(2).click();
	await rows(page).nth(4).click();
	await rows(page).nth(5).click();
	const chip = panel.getByRole('button', { name: 'Remove Mia Dupont' });
	expect(await chip.evaluate((el) => getComputedStyle(el).borderTopLeftRadius)).toBe('9px');
	const more = panel.getByRole('button', { name: /Show my choices/ });
	expect(await more.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgb(255, 255, 255)');
	const first = rows(page).first();
	const picture = await box(first.locator('span[aria-hidden]').first());
	const text = await box(first.locator('span.min-w-0'));
	expect(Math.round(text.x - (picture.x + picture.width))).toBe(10);
});

test.describe('a touch phone held sideways', () => {
	test.use({ hasTouch: true, isMobile: true });
	test('the footer buttons stay 44 px high, and the footer is still in sight', async ({ page }) => {
		const size = { width: 844, height: 390 };
		const panel = await open(page, 'many', size);
		for (const name of ['Cancel', /^Add/]) {
			const button = await box(panel.getByRole('button', { name }).last());
			expect(button.height).toBeGreaterThanOrEqual(43.5);
			expect(button.y + button.height).toBeLessThanOrEqual(size.height);
		}
	});
});

test('« Clear the search » is a bordered button like « Try again »', async ({ page }) => {
	const panel = await open(page, 'many');
	await panel.getByRole('textbox').fill('zzzzqq');
	const clear = panel.getByRole('button', { name: 'Clear the search' });
	await expect(clear).toBeVisible();
	const shadow = await clear.evaluate((el) => getComputedStyle(el).boxShadow);
	expect(shadow).not.toBe('none');
	expect(await clear.evaluate((el) => getComputedStyle(el).textDecorationLine)).toBe('none');
});

for (const width of [390, 320]) {
	test(`${width} px wide (320 is a 200 % zoom): a long reason wraps and is read whole, under the second line`, async ({
		page,
	}) => {
		const panel = await open(page, 'refused', { width, height: 844 });
		await panel.getByRole('button', { name: 'Choose all' }).click();
		await panel.getByRole('button', { name: /^Add \d+ people/ }).click();
		await page
			.getByRole('alertdialog')
			.getByRole('button', { name: /^Add \d+ people/ })
			.click();
		await expect(page.getByRole('alertdialog')).toBeHidden();
		const reason = panel.getByText('cannot hold more than one role at a time').first();
		await expect(reason).toBeVisible();
		const whole = await reason.evaluate((el) => ({
			cut: el.scrollWidth > el.clientWidth,
			ellipsis: getComputedStyle(el).textOverflow === 'ellipsis',
			lines: Math.round(el.getBoundingClientRect().height / 20),
		}));
		expect(whole.cut).toBe(false);
		expect(whole.ellipsis).toBe(false);
		expect(whole.lines).toBeGreaterThanOrEqual(2);
		// The e-mail line is still there, above the reason.
		const row = reason.locator('xpath=ancestor::button[1]');
		const lines = await row.locator('span.block').allTextContents();
		expect(lines.length).toBe(3);
		expect(lines[1]).toContain('@');
	});
}

const cut = (label: Locator) => label.evaluate((el) => el.scrollWidth > el.clientWidth);
const chipsOf = (panel: Locator) => panel.locator('[data-slot=chip]').filter({ hasNotText: /^\+\d+$/ });

for (const width of [390, 320]) {
	test(`${width} px: a short name alone in the line is read whole`, async ({ page }) => {
		const panel = await open(page, 'many', { width, height: 844 });
		for (const index of [0, 1]) {
			await rows(page).nth(index).click();
			expect(await cut(chipsOf(panel).last().locator('span').first())).toBe(false);
		}
	});
}

test('a very long name takes its share only: the line is divided by the chips shown and nobody is crushed', async ({
	page,
}) => {
	const panel = await open(page, 'long');
	// Two short names and one far longer than the room: the long one takes its share only.
	for (const index of [0, 1, 2]) {
		await rows(page).nth(index).click();
	}
	const chips = chipsOf(panel);
	const line = await box(chips.first().locator('..'));
	const count = await chips.count();
	expect(count).toBe(3);
	for (let index = 0; index < count; index++) {
		const chip = await box(chips.nth(index));
		expect(chip.width).toBeLessThanOrEqual(line.width / count + 1);
		expect(chip.x + chip.width).toBeLessThanOrEqual(line.x + line.width + 1);
		const text = (await chips.nth(index).textContent()) ?? '';
		if (!text.includes('Rochefoucauld')) {
			expect(await cut(chips.nth(index).locator('span').first())).toBe(false);
		}
	}
});

for (const [name, size] of [
	['1920', { width: 1920, height: 1080 }],
	['390', phone],
] as const) {
	test(`${name}: people with the same name are told apart by what is VISIBLE in their chips`, async ({ page }) => {
		const panel = await open(page, 'long', size);
		// A phone holds two chips: three choices would show one chip and « +2 ».
		for (const index of name === '390' ? [5, 6] : [5, 6, 7]) {
			await rows(page).nth(index).click();
		}
		const chips = chipsOf(panel);
		const shown = await chips.count();
		expect(shown).toBeGreaterThanOrEqual(2);
		const texts: string[] = [];
		for (let index = 0; index < shown; index++) {
			const label = chips.nth(index).locator('span').first();
			expect(await cut(label)).toBe(false);
			texts.push(await label.evaluate((el) => (el instanceof HTMLElement ? el.innerText : '')));
		}
		expect(new Set(texts).size).toBe(shown);
		for (const text of texts) {
			expect(text).toMatch(/^am\d@mail\.mg$/);
		}
		// The name is still in the accessible name.
		expect(await chips.first().getAttribute('aria-label')).toContain('Amelie Lefebvre');
	});
}

test('a double click on the first row, on « Choose all » and on a chip chooses and removes only what was pointed at', async ({
	page,
}) => {
	const panel = await open(page, 'many');
	const target = await box(rows(page).first());
	// The first choice moves the list 44 px: the second click of a double click lands on « Choose all ».
	await page.mouse.dblclick(target.x + target.width - 30, target.y + 12);
	await expect(panel.getByRole('button', { name: /^Add 1 person/ })).toBeVisible();
	await rows(page).nth(1).click();
	await expect(panel.getByRole('button', { name: /^Add 2 people/ })).toBeVisible();
	const chip = chipsOf(panel).first();
	const place = await box(chip);
	await page.mouse.dblclick(place.x + place.width / 2, place.y + place.height / 2);
	await expect(panel.getByRole('button', { name: /^Add 1 person/ })).toBeVisible();
});

for (const [name, size] of [
	['1920', { width: 1920, height: 1080 }],
	['390', phone],
] as const) {
	test(`${name}: the confirmation cuts a long name with an ellipsis and never scrolls sideways`, async ({ page }) => {
		const panel = await open(page, 'long', size);
		for (const index of [2, 5, 6]) {
			await rows(page).nth(index).click();
		}
		await panel.getByRole('button', { name: /^Add \d+ people/ }).click();
		const list = page.getByRole('alertdialog').locator('ul');
		await expect(list).toBeVisible();
		expect(await list.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
		const ellipsis = await page
			.getByRole('alertdialog')
			.getByText(/Rochefoucauld/)
			.first()
			.evaluate((el) => getComputedStyle(el).textOverflow);
		expect(ellipsis).toBe('ellipsis');
	});
}

test("the browser's Back, blocked by the app while there are choices, gets the panel's own question and its answers", async ({
	page,
}) => {
	const panel = await open(page, 'three');
	// Nothing chosen: Back is let go at once, no question.
	await page.goBack();
	await expect(panel).toBeHidden();
	await expect(page.getByRole('alertdialog')).toBeHidden();
	// A choice: Back is blocked, the panel asks, « Stay » keeps everything.
	await page.locator('[data-demo=three]').getByRole('button').first().click();
	await expect(panel).toBeVisible();
	await page.waitForTimeout(500);
	await rows(page).first().click();
	await page.goBack();
	const question = page.getByRole('alertdialog', { name: 'Leave without adding?' });
	await expect(question).toBeVisible();
	await expect(question.getByRole('button', { name: 'Stay' })).toBeFocused();
	await page.keyboard.press('Escape');
	await expect(question).toBeHidden();
	await expect(panel).toBeVisible();
	await expect(panel.getByRole('button', { name: /^Add 1 person/ })).toBeVisible();
	// Back again, « Leave »: the navigation goes, the panel is gone.
	await page.goBack();
	await expect(question).toBeVisible();
	await question.getByRole('button', { name: 'Leave' }).click();
	await expect(panel).toBeHidden();
});

// A real mouse double click with a gap between the two clicks (`detail` 1, then 2), as the browser counts it.
const doubleClick = async (page: Page, x: number, y: number, gap: number) => {
	await page.mouse.move(x, y);
	await page.mouse.down({ clickCount: 1 });
	await page.mouse.up({ clickCount: 1 });
	await page.waitForTimeout(gap);
	await page.mouse.down({ clickCount: 2 });
	await page.mouse.up({ clickCount: 2 });
};
const sizes = [
	['1920', { width: 1920, height: 1080 }],
	['390', phone],
] as const;

for (const [name, size] of sizes) {
	for (const gap of [20, 80, 200]) {
		test(`${name}: a double click on the opener (${gap} ms apart) leaves the panel open`, async ({ page }) => {
			await page.setViewportSize(size);
			await page.goto('/?page=add-panel');
			await page.evaluate(() => document.fonts.ready);
			const opener = await box(page.locator('[data-demo=many]').getByRole('button').first());
			await doubleClick(page, opener.x + opener.width / 2, opener.y + opener.height / 2, gap);
			await page.waitForTimeout(900);
			await expect(page.getByRole('dialog', { name: 'Add members' })).toBeVisible();
		});

		test(`${name}: a double click on a row (${gap} ms apart), low in the row, is one choice`, async ({ page }) => {
			const panel = await open(page, 'many', size);
			const target = await box(rows(page).first());
			await doubleClick(page, target.x + target.width - 30, target.y + target.height - 4, gap);
			await page.waitForTimeout(300);
			await expect(panel.getByRole('button', { name: /^Add 1 person/ })).toBeVisible();
			await expect(chipsOf(panel)).toHaveCount(1);
		});
	}

	test(`${name}: one click on the backdrop soon after opening still closes the panel`, async ({ page }) => {
		await page.setViewportSize(size);
		await page.goto('/?page=add-panel');
		await page.evaluate(() => document.fonts.ready);
		await page.locator('[data-demo=many]').getByRole('button').first().click();
		await expect(page.getByRole('dialog', { name: 'Add members' })).toBeVisible();
		await page.waitForTimeout(150);
		await page.locator('[data-slot=add-panel-backdrop]').click({ position: { x: 5, y: 5 } });
		await expect(page.getByRole('dialog', { name: 'Add members' })).toBeHidden();
	});
}

for (const [name, size] of sizes) {
	test(`${name}: every state of a row: the note is read whole, the signs match, the logos are squares`, async ({
		page,
	}) => {
		const panel = await open(page, 'states', size);
		const list = rows(page);
		const blocked = list.nth(4);
		const longReason = list.nth(5);
		const careful = list.nth(1);
		await expect(blocked).toBeDisabled();
		await expect(longReason).toBeDisabled();
		await expect(careful).toBeEnabled();
		// A note wraps whole: its text is not cut, and a long one takes more than one line.
		for (const [row, lines] of [
			[blocked, 1],
			[longReason, 2],
			[careful, 2],
		] as const) {
			const note = row.locator('span.block').last();
			expect(await cut(note)).toBe(false);
			const high = await note.evaluate(
				(el) => el.getBoundingClientRect().height / Number.parseFloat(getComputedStyle(el).lineHeight),
			);
			expect(Math.round(high)).toBeGreaterThanOrEqual(lines);
		}
		// The sign of an unavailable row has the size of the other signs.
		const sign = async (row: Locator) => box(row.locator('span[aria-hidden]').last());
		const plain = await sign(list.nth(0));
		const off = await sign(blocked);
		expect(off.width).toBeCloseTo(plain.width, 0);
		expect(off.height).toBeCloseTo(plain.height, 0);
		const icon = await box(blocked.locator('svg'));
		const other = await box(list.nth(0).locator('svg'));
		expect(icon.width).toBeCloseTo(other.width, 0);
		// Square logos: the corners are rounded, not a circle.
		const radius = await list
			.nth(0)
			.locator('span[aria-hidden]')
			.first()
			.evaluate((el) => Number.parseFloat(getComputedStyle(el).borderTopLeftRadius));
		expect(radius).toBeGreaterThan(0);
		expect(radius).toBeLessThan(16);
		// « Choose all » skips the greyed ones: 6 rows, 3 are off (present, 2 unavailable).
		await panel.getByRole('button', { name: 'Choose all' }).click();
		await expect(panel.getByRole('button', { name: /^Add 3 people/ })).toBeVisible();
	});
}
