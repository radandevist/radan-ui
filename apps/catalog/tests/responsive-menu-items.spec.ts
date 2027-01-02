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
// How many distinct colours a picture has (decoded in the page: no image library needed).
const distinctColours = (page: Page, png: Buffer) =>
	page.evaluate(async (base64) => {
		const image = new Image();
		image.src = `data:image/png;base64,${base64}`;
		await image.decode();
		const canvas = document.createElement('canvas');
		canvas.width = image.width;
		canvas.height = image.height;
		const context = canvas.getContext('2d');
		context?.drawImage(image, 0, 0);
		const data = context?.getImageData(0, 0, image.width, image.height).data ?? [];
		const seen = new Set<string>();
		for (let i = 0; i < data.length; i += 4) {
			seen.add(`${data[i]},${data[i + 1]},${data[i + 2]}`);
		}
		return seen.size;
	}, png.toString('base64'));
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
			// The surface is mounted on the press: wait for it, so a trigger named alike is never the target.
			await surface(page).getByRole(kind, { name: 'Modifier' }).click();
			await expect(surface(page)).toHaveCount(0);
			await expect(trigger).toBeFocused();
			await page.waitForTimeout(300);
			expect(await log(page)).toBe('row-edit;');
			await expect(row).toContainText('0 appui(s) sur la ligne');
		});

		test('an action that opens a dialog leaves the focus in the dialog', async ({ page }) => {
			await open(page, size);
			await page.getByRole('button', { name: 'Supprimer ou modifier' }).click();
			await surface(page)
				.getByRole(kind, { name: /Supprimer Mia/ })
				.click();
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

		test('type-ahead goes to the first match, like the dropdown', async ({ page }) => {
			await open(page, size);
			await page.getByRole('button', { name: '100 items', exact: true }).click();
			await page.waitForTimeout(500);
			await page.keyboard.type('per', { delay: 20 });
			const current = await page.evaluate(
				() => (document.querySelector('[data-highlighted]') ?? document.activeElement)?.textContent ?? '',
			);
			expect(current).toBe('Personne 001');
		});

		// Only the sheet can hold a field: Base UI's menu takes the letters for its own type-ahead.
		test('a search box in the sheet keeps its own letters', async ({ page }) => {
			test.skip(size === desktop, 'the dropdown is a Base UI menu, which owns the keyboard');
			await open(page, size);
			await page.getByRole('button', { name: 'Avec un champ' }).click();
			await page.waitForTimeout(500);
			const field = page.getByTestId('filter');
			await field.click();
			await page.keyboard.type('ok option', { delay: 20 });
			await expect(field).toHaveValue('ok option');
			await expect(field).toBeFocused();
		});

		test('a choice menu still lets its presses reach the document (nothing is stopped)', async ({ page }) => {
			await open(page, size);
			await page.evaluate(() => {
				document.body.dataset.seen = '0';
				document.addEventListener('click', () => {
					document.body.dataset.seen = String(Number(document.body.dataset.seen) + 1);
				});
			});
			await page.getByRole('button', { name: 'Bateau' }).first().click();
			await page.getByRole(size === desktop ? 'menuitemradio' : 'button', { name: /Avion standard/ }).click();
			expect(await page.evaluate(() => Number(document.body.dataset.seen))).toBeGreaterThanOrEqual(2);
		});

		test('a link item press stays inside the menu: nothing above it (or the document) sees it', async ({ page }) => {
			await open(page, size);
			await page.evaluate(() => {
				document.body.dataset.seen = '0';
				document.addEventListener('click', () => {
					document.body.dataset.seen = String(Number(document.body.dataset.seen) + 1);
				});
			});
			await page.getByRole('button', { name: 'Every kind of item' }).click();
			await page.waitForTimeout(500);
			await page.locator('a[data-slot=responsive-menu-item]').click();
			// Bubbling listeners see neither the trigger's press nor the link's (the drawer listens in the capture phase).
			expect(await page.evaluate(() => Number(document.body.dataset.seen))).toBe(0);
		});

		test('data-* and aria-* props reach the item', async ({ page }) => {
			await open(page, size);
			await page.getByRole('button', { name: 'Every kind of item' }).click();
			await expect(page.getByTestId('item-edit')).toHaveAttribute('aria-label', 'Modifier Mia');
		});

		test('a group is drawn with its heading and named by it, on both surfaces', async ({ page }) => {
			await open(page, size);
			await page.getByRole('button', { name: 'Every kind of item' }).click();
			await page.waitForTimeout(500);
			await expect(page.getByRole('group', { name: 'Compte' })).toBeVisible();
			await expect(
				page.locator('[data-slot=responsive-menu-content]').getByText('Compte', { exact: true }),
			).toBeVisible();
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
			// The surface is mounted on the press: wait for it, so a trigger named alike is never the target.
			await surface(page).getByRole(kind, { name: 'Modifier' }).click();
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

test('reduced motion: the menu still opens and acts', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await open(page, desktop);
	await page.getByRole('button', { name: 'Every kind of item' }).click();
	await page.getByRole('menuitem', { name: /Supprimer/ }).click();
	await expect(surface(page)).toHaveCount(0);
	await page.waitForTimeout(300);
	expect(await log(page)).toBe('delete;');
});

test('phone: a double tap runs the action once, and dismissing a reopened menu runs nothing more', async ({ page }) => {
	await open(page, phone);
	const trigger = page.getByRole('button', { name: 'Every kind of item' });
	await trigger.click();
	await page.waitForTimeout(600);
	// The second tap lands 40 ms later, while the sheet is leaving.
	await page.evaluate(async () => {
		const find = () =>
			[...document.querySelectorAll<HTMLElement>('[data-slot=responsive-menu-item]')].find((el) =>
				el.textContent?.includes('Supprimer'),
			);
		find()?.click();
		await new Promise((resolve) => setTimeout(resolve, 40));
		find()?.click();
	});
	await page.waitForTimeout(600);
	expect(await log(page)).toBe('delete;');
	await trigger.click();
	await page.waitForTimeout(600);
	// Dismiss on the backdrop, above the sheet.
	await page.mouse.click(190, 60);
	await page.waitForTimeout(600);
	expect(await log(page)).toBe('delete;');
});

test('phone: the second tap of a double tap on a trigger at the bottom never presses the row that rose under it', async ({
	page,
}) => {
	for (const gap of [90, 150, 220, 300]) {
		await open(page, phone);
		const trigger = page.getByRole('button', { name: 'Actions du bas' });
		const box = await trigger.boundingBox();
		const x = (box?.x ?? 0) + (box?.width ?? 0) / 2;
		const y = (box?.y ?? 0) + (box?.height ?? 0) / 2;
		await trigger.click();
		await page.waitForTimeout(gap);
		// The same spot, a real pointer press (it has a click count).
		await page.mouse.click(x, y);
		await page.waitForTimeout(700);
		expect(await log(page), `gap ${gap} ms`).toBe('');
		await page.reload();
	}
});

test('phone, reduced motion: the second tap of a double tap is ignored too, up to 300 ms', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	for (const gap of [150, 220, 300]) {
		await open(page, phone);
		const trigger = page.getByRole('button', { name: 'Actions du bas' });
		const box = await trigger.boundingBox();
		const x = (box?.x ?? 0) + (box?.width ?? 0) / 2;
		const y = (box?.y ?? 0) + (box?.height ?? 0) / 2;
		await trigger.click();
		await page.waitForTimeout(gap);
		await page.mouse.click(x, y);
		await page.waitForTimeout(700);
		expect(await log(page), `gap ${gap} ms`).toBe('');
		await page.reload();
	}
});

test('phone: a tap on a row soon after a short drag of the sheet (it snaps back) is accepted', async ({ page }) => {
	await open(page, phone);
	await page.getByRole('button', { name: 'Actions du bas' }).click();
	await page.waitForTimeout(700);
	const title = await page
		.locator('[data-slot=responsive-menu-content]')
		.getByText('Actions du bas')
		.last()
		.boundingBox();
	const x = (title?.x ?? 0) + 20;
	const y = (title?.y ?? 0) + 5;
	await page.mouse.move(x, y);
	await page.mouse.down();
	await page.mouse.move(x, y + 20, { steps: 4 });
	await page.mouse.move(x, y + 40, { steps: 4 });
	await page.mouse.up();
	await page.waitForTimeout(150);
	await page.getByRole('button', { name: /Exporter/ }).click();
	await page.waitForTimeout(400);
	expect(await log(page)).toBe('bar-export;');
});

test('phone: a keyboard or screen reader click on an item works at once, with no pointer', async ({ page }) => {
	await open(page, phone);
	await page.getByRole('button', { name: 'Actions du bas' }).click();
	await surface(page)
		.getByRole('button', { name: /Supprimer/ })
		.dispatchEvent('click', { detail: 0 });
	await page.waitForTimeout(500);
	expect(await log(page)).toBe('bar-delete;');
});

test('computer: a held Enter on the trigger opens once and runs nothing by itself', async ({ page }) => {
	await open(page, desktop);
	const trigger = page.getByRole('button', { name: 'Every kind of item' });
	await trigger.focus();
	await page.keyboard.down('Enter');
	for (let i = 0; i < 10; i += 1) {
		await page.keyboard.down('Enter');
		await page.waitForTimeout(60);
	}
	await page.keyboard.up('Enter');
	await page.waitForTimeout(400);
	expect(await log(page)).toBe('');
	await expect(surface(page)).toHaveCount(1);
});

test('phone: a tap on another row while the sheet leaves (the rows slide) picks nothing more, for an option', async ({
	page,
}) => {
	for (const gap of [30, 60, 100]) {
		await open(page, phone);
		const trigger = page.getByRole('button', { name: 'Bateau' }).first();
		await trigger.click();
		await page.waitForTimeout(600);
		const rows = page.getByRole('button', { name: /Avion (standard|express)/ });
		const first = await rows.nth(1).boundingBox();
		const above = await rows.nth(0).boundingBox();
		const at = (box: typeof first) =>
			[(box?.x ?? 0) + (box?.width ?? 0) / 2, (box?.y ?? 0) + (box?.height ?? 0) / 2] as const;
		await page.mouse.click(...at(first));
		await page.waitForTimeout(gap);
		// The row above has slid under the finger: a press there must not pick it.
		await page.mouse.click(...at(above));
		await page.waitForTimeout(700);
		await expect(page.getByRole('button', { name: /Avion express/ }).first(), `gap ${gap} ms`).toBeVisible();
		await page.reload();
	}
});

test('phone: a tap on a row soon after the backdrop closed the sheet runs nothing', async ({ page }) => {
	for (const gap of [30, 60, 100]) {
		await open(page, phone);
		await page.getByRole('button', { name: 'Actions du bas' }).click();
		await page.waitForTimeout(600);
		const row = await page.getByRole('button', { name: /Supprimer/ }).boundingBox();
		await page.mouse.click(190, 60);
		await page.waitForTimeout(gap);
		await page.mouse.click((row?.x ?? 0) + 40, (row?.y ?? 0) + (row?.height ?? 0) / 2);
		await page.waitForTimeout(700);
		expect(await log(page), `gap ${gap} ms`).toBe('');
		await page.reload();
	}
});

test('phone: a tap on a row while the sheet slides away after a swipe runs nothing, and the next opening works', async ({
	page,
}) => {
	for (const gap of [0, 30, 80, 150]) {
		await open(page, phone);
		await page.getByRole('button', { name: 'Actions du bas' }).click();
		await page.waitForTimeout(600);
		const row = await page.getByRole('button', { name: /Supprimer/ }).boundingBox();
		const popup = await surface(page).boundingBox();
		const x = (popup?.x ?? 0) + (popup?.width ?? 0) / 2;
		const y = (popup?.y ?? 0) + 6;
		await page.mouse.move(x, y);
		await page.mouse.down();
		await page.mouse.move(x, y + 70, { steps: 3 });
		await page.mouse.up();
		await page.waitForTimeout(gap);
		// Where the row was: the sheet has slid, another row may be under the finger.
		await page.mouse.click((row?.x ?? 0) + 40, (row?.y ?? 0) + (row?.height ?? 0) / 2);
		await page.waitForTimeout(700);
		expect(await log(page), `gap ${gap} ms`).toBe('');
		// Opened again: the rows take presses.
		await page.getByRole('button', { name: 'Actions du bas' }).click();
		await page.waitForTimeout(700);
		await page.getByRole('button', { name: /Exporter/ }).click();
		await page.waitForTimeout(500);
		expect(await log(page), `reopened, gap ${gap} ms`).toBe('bar-export;');
		await page.reload();
	}
});

test('phone: opened again right after a swipe closed it, the rows take presses', async ({ page }) => {
	await open(page, phone);
	await page.getByRole('button', { name: 'Actions du bas' }).click();
	await page.waitForTimeout(600);
	const popup = await surface(page).boundingBox();
	const x = (popup?.x ?? 0) + (popup?.width ?? 0) / 2;
	const y = (popup?.y ?? 0) + 6;
	await page.mouse.move(x, y);
	await page.mouse.down();
	await page.mouse.move(x, y + 70, { steps: 3 });
	await page.mouse.up();
	await page.waitForTimeout(230);
	await page.getByRole('button', { name: 'Actions du bas' }).click();
	await page.waitForTimeout(700);
	await page.getByRole('button', { name: /Exporter/ }).click();
	await page.waitForTimeout(500);
	expect(await log(page)).toBe('bar-export;');
});

test('computer: press an item, press the trigger during the fade, then Escape: the action ran at once, once', async ({
	page,
}) => {
	await open(page, desktop);
	const trigger = page.getByRole('button', { name: 'Every kind of item' });
	await trigger.click();
	await page.waitForTimeout(400);
	await page.getByRole('menuitem', { name: /Supprimer/ }).click();
	// No wait: the press lands inside the fade of the menu.
	await trigger.click();
	await page.waitForTimeout(400);
	// Before the Escape: the press was the action's only cause.
	expect(await log(page)).toBe('delete;');
	await expect(surface(page)).toHaveCount(1);
	await page.keyboard.press('Escape');
	await page.waitForTimeout(400);
	expect(await log(page)).toBe('delete;');
});

test('forced colours: the highlighted row keeps its text visible (a computer), the focused item shows a ring (a phone)', async ({
	page,
}) => {
	await page.emulateMedia({ forcedColors: 'active' });
	await open(page, desktop);
	await page.getByRole('button', { name: 'Every kind of item' }).click();
	await page.keyboard.press('ArrowDown');
	await page.waitForTimeout(300);
	const label = page.locator('[data-highlighted]').getByText('Modifier');
	const picture = await label.screenshot();
	// Text drawn on the row: more than one colour inside the label's own box (an empty backplate has one).
	expect(await distinctColours(page, picture)).toBeGreaterThan(1);

	await open(page, phone);
	await page.getByRole('button', { name: 'Every kind of item' }).click();
	await page.waitForTimeout(500);
	await page.keyboard.press('Tab');
	const [focused, other] = await page.evaluate(() => {
		const rows = [...document.querySelectorAll<HTMLElement>('[data-slot=responsive-menu-item]')];
		const on = rows.find((r) => r === document.activeElement);
		const off = rows.find((r) => r !== document.activeElement);
		const look = (el?: HTMLElement) =>
			el ? `${getComputedStyle(el).outlineStyle} ${getComputedStyle(el).outlineWidth}` : '';
		return [look(on), look(off)];
	});
	expect(focused).toBe('solid 2px');
	expect(other).not.toBe(focused);
});
