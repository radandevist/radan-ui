import { expect, test, type Page } from '@playwright/test';

declare global {
	interface Window {
		loads: string[];
	}
}

// The drawer inside a real TanStack Router (router-drawer/): the library never writes to the history, so a router's
// guards, loaders, Back, Forward and scroll restoration are not disturbed by opening and closing it.
test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

const drawer = (page: Page) => page.locator('[data-slot=app-shell-drawer]');
const menu = (page: Page) => page.getByRole('button', { name: 'Menu' });
const start = async (page: Page, hash = '/a') => {
	await page.goto(`/router-drawer.html#${hash}`);
	await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
};
const openMenu = async (page: Page) => {
	await menu(page).tap();
	await expect(drawer(page)).toBeVisible();
	await page.waitForTimeout(400);
};
const state = (page: Page) =>
	page.evaluate(() => ({
		hash: location.hash,
		length: history.length,
		loads: window.loads.join(),
		y: Math.round(scrollY),
		field: document.querySelector('input')?.value,
	}));
const heading = (page: Page, text: string) => expect(page.getByRole('heading', { level: 1 })).toHaveText(text);

test('open and close on a guarded form: the text stays, nothing is asked, no page is loaded again', async ({
	page,
}) => {
	await start(page, '/dirty');
	await page.getByLabel('Field').fill('typed');
	const before = await state(page);
	for (const close of [
		() => page.keyboard.press('Escape'),
		() => page.touchscreen.tap(370, 700),
		() => drawer(page).evaluate((el) => el.querySelector<HTMLButtonElement>('button')?.click()),
	]) {
		await openMenu(page);
		await close();
		await expect(drawer(page)).toHaveCount(0);
		await page.waitForTimeout(300);
		await expect(page.getByRole('alertdialog')).toHaveCount(0);
		expect(await state(page)).toEqual({ ...before, field: 'typed' });
	}
});

test('an edge swipe that is let go too early costs nothing either', async ({ page }) => {
	await start(page, '/dirty');
	await page.getByLabel('Field').fill('typed');
	const before = await state(page);
	const cdp = await page.context().newCDPSession(page);
	await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 8, y: 400, id: 1 }] });
	for (const x of [20, 40]) {
		await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: 400, id: 1 }] });
		await page.waitForTimeout(120);
	}
	await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
	await expect(drawer(page)).toHaveCount(0);
	await page.waitForTimeout(300);
	await expect(page.getByRole('alertdialog')).toHaveCount(0);
	expect(await state(page)).toEqual({ ...before, field: 'typed' });
});

test('a menu link on a guarded form, then Leave: the page changes', async ({ page }) => {
	await start(page, '/dirty');
	await page.getByLabel('Field').fill('typed');
	await openMenu(page);
	await drawer(page).getByRole('link', { name: 'go /b' }).tap();
	await expect(page.getByRole('alertdialog')).toBeVisible();
	await page.getByRole('button', { name: 'Leave' }).tap();
	await heading(page, 'b');
	expect(await page.evaluate(() => location.hash)).toBe('#/b');
});

test('a menu link on a guarded form, then Stay: the form is still there, with its text', async ({ page }) => {
	await start(page, '/dirty');
	await page.getByLabel('Field').fill('typed');
	await openMenu(page);
	await drawer(page).getByRole('link', { name: 'go /b' }).tap();
	await page.getByRole('button', { name: 'Stay' }).tap();
	await heading(page, 'dirty');
	await expect(page.getByLabel('Field')).toHaveValue('typed');
});

test('a plain link goes to another document', async ({ page }) => {
	// The server answers slowly: nothing may cancel the navigation while it waits.
	await page.route('**/?page=sheet', async (route) => {
		await new Promise((resolve) => setTimeout(resolve, 1500));
		await route.continue();
	});
	await start(page);
	await openMenu(page);
	await drawer(page).getByRole('link', { name: 'other document' }).tap();
	await expect.poll(() => page.url(), { timeout: 8000 }).toContain('/?page=sheet');
});

test('a menu link, Back, Forward: each lands on the right page, and Forward still works', async ({ page }) => {
	await start(page);
	await openMenu(page);
	await drawer(page).getByRole('link', { name: 'go /b' }).tap();
	await heading(page, 'b');
	await page.goBack();
	await heading(page, 'a');
	await page.goForward();
	await heading(page, 'b');
	expect(await page.evaluate(() => location.hash)).toBe('#/b');
	await page.goBack();
	await page.goBack();
	await expect.poll(() => page.url()).not.toContain('router-drawer');
});

test('the page scroll place is kept by opening and closing, and no loader runs again', async ({ page }) => {
	await start(page);
	await page.evaluate(() => scrollTo(0, 900));
	await page.waitForTimeout(300);
	const before = await state(page);
	expect(before.y).toBe(900);
	await openMenu(page);
	await page.keyboard.press('Escape');
	await expect(drawer(page)).toHaveCount(0);
	await page.waitForTimeout(300);
	expect(await state(page)).toEqual(before);
});
