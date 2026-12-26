import { expect, test, type CDPSession, type Page } from '@playwright/test';

declare global {
	interface Window {
		closes: number;
	}
}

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

test('opening and closing never writes to the history, and Escape asks to close once', async ({ page }) => {
	await open(page);
	const before = await page.evaluate(() => [history.length, JSON.stringify(history.state)]);
	const menu = page.getByRole('button', { name: 'Open navigation' });
	await menu.tap();
	await expect.poll(() => reach(page)).toBe(303);
	expect(await page.evaluate(() => [history.length, JSON.stringify(history.state)])).toEqual(before);
	await page.evaluate(() => {
		window.closes = 0;
	});
	await page.keyboard.press('Escape');
	await expect(drawer(page)).toHaveCount(0);
	await page.waitForTimeout(300);
	// One request to close, though the dialog and a CloseWatcher both hear the key.
	expect(await page.evaluate(() => window.closes)).toBe(1);
	await menu.tap();
	await page.touchscreen.tap(370, 400);
	await expect(drawer(page)).toHaveCount(0);
	expect(await page.evaluate(() => [history.length, JSON.stringify(history.state)])).toEqual(before);
});

test('a link closes it and is followed', async ({ page }) => {
	await open(page);
	await page.getByRole('button', { name: 'Open navigation' }).tap();
	await drawer(page).getByRole('link', { name: 'All orders 128' }).tap();
	await expect(drawer(page)).toHaveCount(0);
	await expect.poll(() => page.url()).toContain('#all');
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

	test('a confirmation: an alert dialog is open', async ({ page }) => {
		await open(page, 'guards');
		// The same swipe opens it when nothing else is open.
		await swipe(page, { x: 8, y: 600 }, 200, 16);
		await expect(drawer(page)).toBeVisible();
		await page.keyboard.press('Escape');
		await expect(drawer(page)).toHaveCount(0);
		await page.getByTestId('alert-open').tap();
		await expect(page.getByRole('alertdialog')).toBeVisible();
		await swipe(page, { x: 8, y: 600 }, 200, 16);
		await expect(drawer(page)).toHaveCount(0);
	});

	test('the library Slider', async ({ page }) => {
		await open(page, 'guards');
		const box = (await page.getByTestId('library-slider').boundingBox())!;
		// On its touch area, and in its own padding on the left of it.
		for (const x of [22, 8]) {
			await swipe(page, { x, y: box.y + box.height / 2 }, 200, 16);
			await expect(drawer(page)).toHaveCount(0);
		}
		await swipe(page, { x: 8, y: 600 }, 200, 16);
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
		// The drawer is out under the finger: the cancel is what puts it back.
		await expect.poll(() => reach(page)).toBeGreaterThan(40);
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

test('a tap that slides 6 px sideways is still a tap on a line of the drawer', async ({ page }) => {
	await open(page);
	await page.getByRole('button', { name: 'Open navigation' }).tap();
	await expect.poll(() => reach(page)).toBe(303);
	const box = (await drawer(page).getByRole('link', { name: 'Archive' }).boundingBox())!;
	await swipe(page, { x: box.x + 100, y: box.y + 20 }, box.x + 94, 16, box.y + 21);
	await expect.poll(() => page.url()).toContain('#archive');
});

test('the drawer keeps out of the status bar and the home bar', async ({ page }) => {
	const cdp = await page.context().newCDPSession(page);
	await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 47, bottom: 34, left: 0, right: 0 } });
	await open(page);
	await page.getByRole('button', { name: 'Open navigation' }).tap();
	await expect.poll(() => reach(page)).toBe(303);
	const first = (await drawer(page).locator('[data-slot=app-shell-panel] a').first().boundingBox())!;
	expect(first.y).toBeGreaterThanOrEqual(47);
	const rail = (await drawer(page).locator('[data-slot=app-shell-rail] a').first().boundingBox())!;
	expect(rail.y).toBeGreaterThanOrEqual(47);
	expect(await drawer(page).evaluate((el) => getComputedStyle(el).paddingBottom)).toBe('34px');
});

test('the keyboard close button does not widen the drawer', async ({ page }) => {
	await open(page);
	await page.getByRole('button', { name: 'Open navigation' }).tap();
	await expect.poll(() => reach(page)).toBe(303);
	for (
		let i = 0;
		i < 12 && !(await page.getByRole('button', { name: 'Close' }).evaluate((el) => el === document.activeElement));
		i++
	) {
		await page.keyboard.press('Tab');
	}
	await expect(page.getByRole('button', { name: 'Close' })).toBeFocused();
	expect(await reach(page)).toBe(303);
});

test('two fingers: a second one landing puts the drawer back', async ({ page }) => {
	await open(page);
	const cdp = await page.context().newCDPSession(page);
	const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', ...points: [number, number][]) =>
		cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y], id) => ({ x, y, id: id + 1 })) });
	await touch('touchStart', [10, 400]);
	for (const x of [30, 60, 90]) {
		await touch('touchMove', [x, 400]);
		await page.waitForTimeout(30);
	}
	await expect.poll(() => reach(page)).toBeGreaterThan(40);
	await touch('touchStart', [90, 400], [300, 400]);
	await touch('touchMove', [110, 400], [280, 400]);
	// Both fingers are still down: the drawer is already going.
	await expect(drawer(page)).toHaveCount(0);
	await touch('touchEnd');
});

test('with reduced motion a cancelled swipe puts it back at once', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await open(page);
	const cdp = await page.context().newCDPSession(page);
	await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 8, y: 400, id: 1 }] });
	await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 60, y: 400, id: 1 }] });
	await expect(drawer(page)).toBeVisible();
	await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
	// No slide of 200 ms: either it is gone, or its own transition is off.
	expect(
		await drawer(page).evaluateAll((els) => els.map((el) => (el instanceof HTMLElement ? el.style.transition : ''))),
	).not.toContain('translate 200ms var(--surface-ease-exit, cubic-bezier(0.4,0,1,1))');
	await expect(drawer(page)).toHaveCount(0, { timeout: 1000 });
});

test('nothing blocking is listened to while idle, and nothing at all from md', async ({ page }) => {
	await open(page);
	const cdp = await page.context().newCDPSession(page);
	const listeners = async () => {
		const { result } = await cdp.send('Runtime.evaluate', { expression: 'window' });
		const { listeners } = await cdp.send('DOMDebugger.getEventListeners', { objectId: result.objectId! });
		return listeners.filter(({ type }) => /^(touch|pointer)/.test(type));
	};
	const phone = await listeners();
	expect(phone.some(({ type }) => type === 'pointerdown')).toBe(true);
	expect(phone.filter(({ type, passive }) => type.startsWith('touch') && !passive)).toEqual([]);
	await page.setViewportSize({ width: 900, height: 700 });
	await expect.poll(async () => (await listeners()).length).toBe(0);
});
