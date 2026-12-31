import { expect, type Locator, type Page, test } from '@playwright/test';

// What jsdom cannot see: the real size of the touch band, a native fieldset and form reset, forced colours, reduced
// motion and the opaque focus ring. Pages: apps/catalog/pages/{checkbox,switch}.page.tsx.
const kinds = [
	{ kind: 'checkbox', role: 'checkbox' },
	{ kind: 'switch', role: 'switch' },
] as const;

const open = async (page: Page, kind: string, theme = 'light') => {
	await page.goto(`/?page=${kind}&theme=${theme}`);
	await page.evaluate(() => document.fonts.ready);
};

const checked = (control: Locator) => control.getAttribute('aria-checked');

for (const { kind, role } of kinds) {
	test.describe(`${kind}: native form`, () => {
		test('a fieldset that is disabled turns it off for mouse and keyboard, and turning it on again frees it', async ({
			page,
		}) => {
			await open(page, kind);
			const control = page.getByRole(role, { name: 'In a fieldset' });
			await control.click({ force: true });
			await control.focus();
			await page.keyboard.press('Space');
			expect(await checked(control)).toBe('true');
			expect(Number(await control.evaluate((el) => getComputedStyle(el).opacity))).toBeLessThan(1);
			expect(await control.evaluate((el) => el.matches(':disabled'))).toBe(true);
			await page.getByRole('button', { name: 'Unlock the fieldset' }).click();
			await control.click();
			expect(await checked(control)).toBe('false');
			await page.getByRole('button', { name: 'Lock the fieldset' }).click();
			await control.click({ force: true });
			expect(await checked(control)).toBe('false');
		});

		test('a fieldset changed by the page alone, with no re-render of the control, locks and unlocks it', async ({
			page,
		}) => {
			await open(page, kind);
			const control = page.getByRole(role, { name: 'In a fieldset' });
			const fieldset = page.locator('[data-testid="native-form"] fieldset').first();
			await fieldset.evaluate((el: HTMLFieldSetElement) => {
				el.disabled = false;
			});
			await control.click();
			expect(await checked(control)).toBe('false');
			await fieldset.evaluate((el: HTMLFieldSetElement) => {
				el.disabled = true;
			});
			await control.click({ force: true });
			await control.focus();
			await page.keyboard.press('Space');
			expect(await checked(control)).toBe('false');
			expect(await control.evaluate((el) => el.matches(':disabled'))).toBe(true);
		});

		test('a control in the first legend of a disabled fieldset stays enabled, as in the browser', async ({ page }) => {
			await open(page, kind);
			const inLegend = page.getByRole(role, { name: 'In the legend' });
			await inLegend.click();
			expect(await checked(inLegend)).toBe('true');
			const after = page.getByRole(role, { name: 'After the legend' });
			await after.click({ force: true });
			expect(await checked(after)).toBe('false');
		});

		test('in a disabled fieldset the label and the description dim too, and light up again when it is enabled', async ({
			page,
		}) => {
			await open(page, kind);
			const opacity = (text: string) =>
				page.getByText(text, { exact: true }).evaluate((el) => Number(getComputedStyle(el).opacity));
			expect(await opacity('Field label')).toBeLessThan(1);
			expect(await opacity('Field description')).toBeLessThan(1);
			await page.locator('[data-testid="legend-fieldset"]').evaluate((el: HTMLFieldSetElement) => {
				el.disabled = false;
			});
			expect(await opacity('Field label')).toBe(1);
			expect(await opacity('Field description')).toBe(1);
		});

		test('Enter: a checkbox submits the form, a switch flips (as before)', async ({ page }) => {
			await open(page, kind);
			const off = page.getByRole(role, { name: 'Off by default' });
			await off.focus();
			await page.keyboard.press('Enter');
			if (kind === 'checkbox') {
				await expect(page.getByTestId('sent')).toHaveText('on=on');
				expect(await checked(off)).toBe('false');
			} else {
				await expect(off).toHaveAttribute('aria-checked', 'true');
			}
		});

		test('a <label for> names it and a press on that label flips it', async ({ page }) => {
			await open(page, kind);
			await page.getByText('Named by a label for').click();
			await expect(page.getByRole(role, { name: 'Named by a label for' })).toHaveAttribute('aria-checked', 'true');
		});

		test('a reset that the form cancels changes nothing', async ({ page }) => {
			await open(page, kind);
			const kept = page.getByRole(role, { name: 'Kept', exact: true });
			await kept.click();
			await page.getByRole('button', { name: 'Reset, cancelled' }).click();
			await page.waitForTimeout(100);
			expect(await checked(kept)).toBe('false');
		});

		test('a position class of the caller wins over the library one', async ({ page }) => {
			await open(page, kind);
			const positioned = page.getByRole(role, { name: 'Positioned' });
			expect(await positioned.evaluate((el) => getComputedStyle(el).position)).toBe('absolute');
		});

		test('reset puts the screen and the data back together', async ({ page }) => {
			await open(page, kind);
			const on = page.getByRole(role, { name: 'On by default' });
			const off = page.getByRole(role, { name: 'Off by default' });
			await on.click();
			await off.click();
			await page.getByRole('button', { name: 'Reset', exact: true }).click();
			await expect(on).toHaveAttribute('aria-checked', 'true');
			await expect(off).toHaveAttribute('aria-checked', 'false');
			await page.getByRole('button', { name: 'Submit' }).click();
			// The fieldset is disabled, so its control is not sent; the others match what the screen shows.
			await expect(page.getByTestId('sent')).toHaveText('on=on');
			// The next press is not lost.
			await on.click();
			await expect(on).toHaveAttribute('aria-checked', 'false');
			await page.getByRole('button', { name: 'Submit' }).click();
			await expect(page.getByTestId('sent')).toHaveText('');
		});

		test('a press is submitted', async ({ page }) => {
			await open(page, kind);
			await page.getByRole(role, { name: 'Off by default' }).click();
			await page.getByRole('button', { name: 'Submit' }).click();
			await expect(page.getByTestId('sent')).toHaveText('on=on&off=on');
		});
	});

	test.describe(`${kind}: read only`, () => {
		test('the keyboard does not change it', async ({ page }) => {
			await open(page, kind);
			const control = page.getByRole(role, {
				name: kind === 'checkbox' ? 'Read only, checked' : 'Read only, on default',
			});
			await control.focus();
			await page.keyboard.press('Space');
			expect(await checked(control)).toBe('true');
		});
	});

	test.describe(`${kind}: focus, colours and motion`, () => {
		test('the focus ring is opaque, in both themes', async ({ page }) => {
			for (const [theme, ink] of [
				['light', 'rgb(24, 24, 27)'],
				['dark', 'rgb(212, 212, 216)'],
			]) {
				await open(page, kind, theme);
				await page.keyboard.press('Tab');
				const control = page.locator(`[data-slot="${kind}"]:focus-visible`).first();
				await expect.poll(() => control.evaluate((el) => getComputedStyle(el).boxShadow)).toContain(ink);
			}
		});

		test('forced colours: only the focused one has an outline', async ({ page }) => {
			await page.emulateMedia({ forcedColors: 'active' });
			await open(page, kind);
			const controls = page.locator(`[data-slot="${kind}"]`);
			const outline = (index: number) => controls.nth(index).evaluate((el) => getComputedStyle(el).outlineStyle);
			expect(await outline(1)).toBe('none');
			await page.keyboard.press('Tab');
			expect(await controls.first().evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('solid');
			expect(await outline(1)).toBe('none');
		});

		test('reduced motion: nothing slides or fades', async ({ page }) => {
			await page.emulateMedia({ reducedMotion: 'reduce' });
			await open(page, kind);
			const duration = await page
				.locator(`[data-slot="${kind}"]`)
				.first()
				.evaluate(
					(el, isSwitch) => getComputedStyle(isSwitch ? el.firstElementChild! : el).transitionProperty,
					kind === 'switch',
				);
			expect(duration).toBe('none');
		});
	});
}

test('switch, forced colours: the thumb shows against its track, on and off', async ({ page }) => {
	await page.emulateMedia({ forcedColors: 'active' });
	await open(page, 'switch');
	const look = (name: string) =>
		page.getByRole('switch', { name, exact: true }).evaluate((el) => {
			const track = getComputedStyle(el).backgroundColor;
			return { track, thumb: getComputedStyle(el.firstElementChild!).backgroundColor };
		});
	const on = await look('On default');
	const off = await look('Off default');
	expect(on.thumb).not.toBe(on.track);
	expect(off.thumb).not.toBe(off.track);
	expect(on.track).not.toBe(off.track);
});

test.describe('on a touch screen', () => {
	test.use({ hasTouch: true, isMobile: true });

	// A point 21 px from the centre is on the control itself (the 44 px band), 23 px away it is not.
	const reach = (control: Locator) =>
		control.evaluate((el) => {
			const box = el.getBoundingClientRect();
			const cx = box.x + box.width / 2;
			const cy = box.y + box.height / 2;
			const on = (x: number, y: number) => document.elementFromPoint(x, y)?.closest('[data-slot]') === el;
			const around = (d: number) => [on(cx - d, cy), on(cx + d, cy), on(cx, cy - d), on(cx, cy + d)];
			return { inside: around(21), outside: around(23) };
		});

	for (const [kind, role, name] of [
		['checkbox', 'checkbox', 'Unchecked'],
		['switch', 'switch', 'Off default'],
		['switch', 'switch', 'Off sm'],
	] as const) {
		test(`${name} ${kind} has a 44 x 44 px target`, async ({ page }) => {
			await open(page, kind);
			const control = page.getByRole(role, { name, exact: true });
			await control.scrollIntoViewIfNeeded();
			const { inside, outside } = await reach(control);
			expect(inside).toEqual([true, true, true, true]);
			expect(outside).toEqual([false, false, false, false]);
		});
	}

	test('in dense rows a label is the target and the band of a box never reaches the next row', async ({ page }) => {
		await open(page, 'checkbox');
		const rows = page.getByTestId('dense').locator('label');
		await rows.first().scrollIntoViewIfNeeded();
		// Over the box's column, 2 px inside the edge between row 1 and row 2: each point belongs to its own row.
		const owners = await page.getByTestId('dense').evaluate((list) => {
			const [one, two] = [...list.querySelectorAll('label')].map((label) => label.getBoundingClientRect());
			const x = one!.x + 8;
			const owner = (y: number) =>
				[...list.querySelectorAll('label')].indexOf(document.elementFromPoint(x, y)!.closest('label')!);
			return [owner(one!.bottom - 2), owner(two!.top + 2)];
		});
		expect(owners).toEqual([0, 1]);
		// A press on the right of a row ticks that row only.
		const first = (await rows.nth(0).boundingBox())!;
		await page.touchscreen.tap(first.x + first.width - 10, first.y + 16);
		await expect(page.getByRole('checkbox', { name: 'Mia Dupont', exact: true })).toHaveAttribute(
			'aria-checked',
			'true',
		);
		await expect(page.getByRole('checkbox', { name: 'Hugo Simon', exact: true })).toHaveAttribute(
			'aria-checked',
			'false',
		);
	});
});

test('checkbox with sr-only keeps its 1 px box and the chip its width', async ({ page }) => {
	await open(page, 'checkbox');
	const box = page.getByTestId('chip').locator('[data-slot="checkbox"]');
	expect(await box.evaluate((el) => getComputedStyle(el).position)).toBe('absolute');
	// The chip is the text and the padding only: "Chip" in 14 px text with 12 px each side stays under 60 px.
	expect((await page.getByTestId('chip').boundingBox())!.width).toBeLessThan(60);
});
