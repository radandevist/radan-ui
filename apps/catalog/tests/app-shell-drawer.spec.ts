import { expect, test, type CDPSession, type Page } from '@playwright/test';

// The phone drawer with a real touch screen: every finger goes through the browser's own touch pipeline (CDP).
test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

const drawer = (page: Page) => page.locator('[data-slot=app-shell-drawer]');
const open = async (page: Page, demo = 'open') => {
	await page.goto(`/?page=app-shell&fixtures=${demo}`);
	await expect(page.getByRole('main')).toBeVisible();
};
/** The right edge of the drawer on screen: its width when open, 0 when it is all the way out. */
const reach = (page: Page) => drawer(page).evaluate((el) => Math.round(el.getBoundingClientRect().right));

/** One finger. `step` is the time between two moves: small is a flick, large a slow drag. */
const finger = async (page: Page, from: { x: number; y: number }, step = 16) => {
	const cdp: CDPSession = await page.context().newCDPSession(page);
	let t = Date.now() / 1000;
	let at = from;
	const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', to?: { x: number; y: number }) => {
		t += step / 1000;
		return cdp.send('Input.dispatchTouchEvent', {
			type,
			touchPoints: to ? [{ x: to.x, y: to.y, id: 1 }] : [],
			timestamp: t,
		});
	};
	await send('touchStart', from);
	return {
		/** Moves in small steps to the new place. */
		async to(x: number, y = from.y) {
			const n = 8;
			for (let i = 1; i <= n; i++) {
				await send('touchMove', { x: at.x + ((x - at.x) * i) / n, y: at.y + ((y - at.y) * i) / n });
				await page.waitForTimeout(step);
			}
			at = { x, y };
		},
		async up() {
			await send('touchEnd');
			await cdp.detach();
		},
	};
};
const swipe = async (page: Page, from: { x: number; y: number }, x: number, step = 16, y = from.y) => {
	const f = await finger(page, from, step);
	await f.to(x, y);
	await f.up();
};

test('the menu button opens a named dialog with the same rail and panel, lines of 44 px, the page behind out of reach', async ({
	page,
}) => {
	await open(page);
	await page.getByRole('button', { name: 'Open navigation' }).tap();
	const dialog = page.getByRole('dialog', { name: 'Navigation' });
	await expect(dialog).toBeVisible();
	await expect(dialog.getByRole('navigation', { name: 'Sections' })).toBeVisible();
	await expect(dialog.getByRole('link', { name: 'Late 0' })).toBeVisible();
	expect((await dialog.getByRole('link', { name: 'Late 0' }).boundingBox())!.height).toBe(44);
	expect((await dialog.getByRole('link', { name: 'Deliveries', exact: true }).boundingBox())!.height).toBe(44);
	await expect.poll(() => reach(page)).toBe(303);
	// The page behind: not in the accessibility tree, and the first focus is in the drawer.
	await expect(page.getByRole('button', { name: 'Side panel' })).toHaveCount(0);
	expect(await page.evaluate(() => document.activeElement?.closest('[role=dialog]') !== null)).toBe(true);
});

test('Escape closes it and the focus goes back to the menu button', async ({ page }) => {
	await open(page);
	const menu = page.getByRole('button', { name: 'Open navigation' });
	await menu.tap();
	await expect(drawer(page)).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(drawer(page)).toHaveCount(0);
	await expect(menu).toBeFocused();
});

test('a tap outside closes it', async ({ page }) => {
	await open(page);
	await page.getByRole('button', { name: 'Open navigation' }).tap();
	await expect(drawer(page)).toBeVisible();
	await page.touchscreen.tap(370, 400);
	await expect(drawer(page)).toHaveCount(0);
});

test('the system Back closes it, the page stays, and no entry is left behind by another close', async ({ page }) => {
	await open(page);
	const url = page.url();
	const length = await page.evaluate(() => history.length);
	await page.getByRole('button', { name: 'Open navigation' }).tap();
	await expect(drawer(page)).toBeVisible();
	expect(await page.evaluate(() => history.length)).toBe(length + 1);
	await page.goBack();
	await expect(drawer(page)).toHaveCount(0);
	expect(page.url()).toBe(url);
	await expect(page.getByRole('main')).toBeVisible();
	// Closed by Escape: the entry goes away, a Back leaves the page it was on.
	await page.getByRole('button', { name: 'Open navigation' }).tap();
	await page.keyboard.press('Escape');
	await expect(drawer(page)).toHaveCount(0);
	await expect.poll(() => page.evaluate(() => history.state?.radanDrawer ?? false)).toBe(false);
});

test('a link closes it, and Back from the new place does not stop on the drawer', async ({ page }) => {
	await open(page);
	const start = page.url();
	await page.getByRole('button', { name: 'Open navigation' }).tap();
	await drawer(page).getByRole('link', { name: 'All orders 128' }).tap();
	await expect(drawer(page)).toHaveCount(0);
	await expect.poll(() => page.url()).toContain('#all');
	await page.goBack();
	await expect.poll(() => page.url()).toBe(start);
});

test('from md the drawer is gone: it closes when the window grows', async ({ page }) => {
	await open(page);
	await page.getByRole('button', { name: 'Open navigation' }).tap();
	await expect(drawer(page)).toBeVisible();
	await page.setViewportSize({ width: 900, height: 700 });
	await expect(drawer(page)).toHaveCount(0);
});

test('the drawer follows the finger from the left edge', async ({ page }) => {
	await open(page);
	const f = await finger(page, { x: 8, y: 400 }, 30);
	await f.to(60);
	await expect.poll(() => reach(page)).toBeGreaterThan(40);
	expect(await reach(page)).toBeLessThanOrEqual(64);
	await f.to(130);
	await expect.poll(() => reach(page)).toBeGreaterThan(110);
	expect(await reach(page)).toBeLessThanOrEqual(134);
	const backdrop = await page
		.locator('[data-slot=sheet-backdrop]')
		.evaluate((el) => Number(getComputedStyle(el).opacity));
	expect(backdrop).toBeGreaterThan(0.2);
	expect(backdrop).toBeLessThan(0.7);
	await f.up();
	await expect.poll(() => reach(page)).toBe(303);
});

test('released half-way: past 35 % it opens, before it goes back', async ({ page }) => {
	await open(page);
	await swipe(page, { x: 8, y: 400 }, 140, 30);
	await expect.poll(() => reach(page)).toBe(303);
	await page.keyboard.press('Escape');
	await expect(drawer(page)).toHaveCount(0);
	await swipe(page, { x: 8, y: 400 }, 80, 30);
	await expect(drawer(page)).toHaveCount(0);
	await expect(page.getByRole('button', { name: 'Open navigation' })).toBeVisible();
});

test('a fast flick opens it from a short distance', async ({ page }) => {
	await open(page);
	await swipe(page, { x: 8, y: 400 }, 70, 2);
	await expect(drawer(page)).toBeVisible();
	await expect.poll(() => reach(page)).toBe(303);
});

test('closing by the finger: a swipe left past a quarter closes it, a short one does not, a flick does', async ({
	page,
}) => {
	await open(page);
	const menu = page.getByRole('button', { name: 'Open navigation' });
	await menu.tap();
	await swipe(page, { x: 250, y: 400 }, 230, 30);
	await expect.poll(() => reach(page)).toBe(303);
	await swipe(page, { x: 250, y: 400 }, 100, 30);
	await expect(drawer(page)).toHaveCount(0);
	await menu.tap();
	await expect.poll(() => reach(page)).toBe(303);
	await swipe(page, { x: 250, y: 400 }, 215, 2);
	await expect(drawer(page)).toHaveCount(0);
});

test('a vertical swipe from the edge scrolls the page and opens nothing', async ({ page }) => {
	await open(page);
	await swipe(page, { x: 8, y: 600 }, 8, 16, 200);
	await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(100);
	await expect(drawer(page)).toHaveCount(0);
});

test('the list inside the open drawer still scrolls up and down', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 200 });
	await open(page);
	await page.getByRole('button', { name: 'Open navigation' }).tap();
	await expect.poll(() => reach(page)).toBe(303);
	const panel = drawer(page).locator('[data-slot=app-shell-panel]');
	await swipe(page, { x: 200, y: 180 }, 200, 16, 20);
	await expect.poll(() => panel.evaluate((el) => el.scrollTop)).toBeGreaterThan(10);
	await expect(drawer(page)).toBeVisible();
});

test.describe('the edge swipe leaves alone', () => {
	test('a box that scrolls sideways', async ({ page }) => {
		await open(page, 'guards');
		const box = (await page.getByTestId('sideways').boundingBox())!;
		await swipe(page, { x: 22, y: box.y + 20 }, 200, 16);
		await expect(drawer(page)).toHaveCount(0);
		// The same swipe, a few pixels to the left and off the strip: it opens.
		await swipe(page, { x: 8, y: box.y + 20 }, 200, 16);
		await expect(drawer(page)).toBeVisible();
	});

	test('a slider', async ({ page }) => {
		await open(page, 'guards');
		const box = (await page.getByTestId('slider').boundingBox())!;
		await swipe(page, { x: 22, y: box.y + box.height / 2 }, 200, 16);
		await expect(drawer(page)).toHaveCount(0);
		await swipe(page, { x: 8, y: box.y + box.height / 2 }, 200, 16);
		await expect(drawer(page)).toBeVisible();
	});

	test('a text selection', async ({ page }) => {
		await open(page, 'guards');
		await page.getByTestId('selectable').evaluate((el) => getSelection()!.selectAllChildren(el));
		const box = (await page.getByTestId('selectable').boundingBox())!;
		await swipe(page, { x: 8, y: box.y + 4 }, 200, 16);
		await expect(drawer(page)).toHaveCount(0);
		await page.evaluate(() => getSelection()!.removeAllRanges());
		await swipe(page, { x: 8, y: box.y + 4 }, 200, 16);
		await expect(drawer(page)).toBeVisible();
	});

	test('a page that turns it off: the button still opens the drawer', async ({ page }) => {
		await open(page, 'detail');
		await swipe(page, { x: 8, y: 400 }, 200, 16);
		await expect(drawer(page)).toHaveCount(0);
		await page.getByRole('button', { name: 'Open navigation' }).tap();
		await expect(drawer(page)).toBeVisible();
	});

	test('a browser that takes the gesture: a cancel never opens it', async ({ page }) => {
		await open(page);
		const cdp = await page.context().newCDPSession(page);
		await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 8, y: 400, id: 1 }] });
		for (const x of [30, 60, 90]) {
			await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: 400, id: 1 }] });
			await page.waitForTimeout(30);
		}
		await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
		await expect(drawer(page)).toHaveCount(0);
	});
});

test('with reduced motion a swipe from the edge simply opens it', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await open(page);
	await swipe(page, { x: 8, y: 400 }, 120, 30);
	await expect(drawer(page)).toBeVisible();
	await expect.poll(() => reach(page)).toBe(303);
});
