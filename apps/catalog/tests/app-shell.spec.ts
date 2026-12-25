import { expect, test, type Page } from '@playwright/test';
import { panelLinkProblems, tableScrollProblems } from '@radandevist/radan-ui/qa';

// docs/rules/app-shell.md in a real browser: jsdom has no layout.
const open = async (page: Page, demo: string, width: number, height = 700) => {
	await page.setViewportSize({ width, height });
	await page.goto(`/?page=app-shell&fixtures=${demo}`);
	await expect(page.getByRole('main')).toBeVisible();
};
const slot = (page: Page, name: string) => page.locator(`[data-slot=app-shell-${name}]`);
const box = async (page: Page, name: string) => (await slot(page, name).boundingBox())!;
const scrolls = (page: Page) =>
	page.evaluate(() => {
		const main = document.querySelector('main')!;
		const root = document.documentElement;
		return { main: main.scrollHeight > main.clientHeight, window: root.scrollHeight > root.clientHeight };
	});

for (const width of [768, 820, 1440]) {
	test(`${width} px: rail 56, panel 247, bar 68, the page takes the rest and is the only scroller`, async ({
		page,
	}) => {
		await open(page, 'open', width);
		expect(await box(page, 'rail')).toEqual({ x: 0, y: 0, width: 56, height: 700 });
		expect(await box(page, 'panel')).toEqual({ x: 56, y: 0, width: 247, height: 700 });
		expect(await page.locator('header').boundingBox()).toEqual({ x: 303, y: 0, width: width - 303, height: 68 });
		expect(await box(page, 'main')).toEqual({ x: 303, y: 68, width: width - 303, height: 632 });
		expect(await scrolls(page)).toEqual({ main: true, window: false });
	});
}

test('a page without a panel: the page starts at the rail', async ({ page }) => {
	await open(page, 'no-panel', 1440);
	expect((await box(page, 'main')).x).toBe(56);
});

test('on a phone the window scrolls, the rail and the panel are hidden', async ({ page }) => {
	await open(page, 'open', 390);
	expect(await scrolls(page)).toEqual({ main: false, window: true });
	await expect(slot(page, 'rail')).toBeHidden();
	await expect(slot(page, 'panel')).toBeHidden();
});

for (const width of [390, 1440]) {
	test(`${width} px: the skeleton has the boxes of the real frame`, async ({ page }) => {
		// The boxes of the frame, then of each line of the rail and of the panel.
		const boxes = () =>
			page.evaluate(() => {
				const lines = ['rail', 'panel'].flatMap((name) => [
					...document.querySelectorAll(`[data-slot=app-shell-${name}], [data-slot=app-shell-${name}] > *`),
				]);
				const groups = [...document.querySelectorAll('[data-slot=app-shell-panel] > * > *')];
				return [...lines, ...groups, document.querySelector('header')!, document.querySelector('main')!].map((el) => {
					const { x, y, width: w, height: h } = el.getBoundingClientRect();
					return el.tagName === 'MAIN' ? [x, y, w] : [x, y, w, h];
				});
			});
		await open(page, 'open', width);
		const real = await boxes();
		await open(page, 'loading', width);
		expect(await boxes()).toEqual(real);
		expect(real.length).toBeGreaterThan(14);
	});
}

test('closing slides the panel under the rail, its links leave the tab order, opening brings them back', async ({
	page,
}) => {
	await open(page, 'open', 1440);
	const toggle = page.getByRole('button', { name: 'Side panel' });
	await toggle.click();
	// Half-way it is still there: it moves, it does not vanish.
	const x = (await box(page, 'panel')).x;
	expect(x).toBeGreaterThan(56 - 247);
	await expect(slot(page, 'panel')).toBeHidden();
	await expect(toggle).toHaveAttribute('aria-expanded', 'false');
	await expect.poll(async () => (await box(page, 'main')).x).toBe(56);
	await page.getByRole('link', { name: 'Settings' }).focus();
	await page.keyboard.press('Tab');
	await expect(toggle).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page.getByRole('link', { name: 'All orders 128' })).toBeVisible();
	await expect.poll(async () => (await box(page, 'main')).x).toBe(303);
});

test('with reduced motion the panel closes at once', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await open(page, 'open', 1440);
	const after = await page.getByRole('button', { name: 'Side panel' }).evaluate(async (toggle: HTMLElement) => {
		toggle.click();
		await new Promise((resolve) => requestAnimationFrame(resolve));
		return document.querySelector('main')!.getBoundingClientRect().x;
	});
	expect(after).toBe(56);
});

test('nothing can slide the frame, and a fixed element of a page is placed in the window', async ({ page }) => {
	await open(page, 'open', 1440);
	const moved = await page.evaluate(() => {
		const root = document.querySelector('[data-slot=app-shell]')!;
		const tall = document.createElement('div');
		tall.style.cssText = 'height:200px;margin-bottom:-200px;flex-shrink:0';
		document.querySelector('[data-slot=app-shell-body]')!.append(tall);
		root.scrollTop = 50;
		return root.scrollTop;
	});
	expect(moved).toBe(0);
	await open(page, 'fixed', 1440);
	expect(await page.getByTestId('fixed').boundingBox()).toMatchObject({ x: 0, y: 0 });
});

test('a window too short for the rail: its last entry can still be reached', async ({ page }) => {
	await open(page, 'open', 1440, 200);
	const last = page.getByRole('link', { name: 'Settings' });
	await last.focus();
	await expect(last).toBeInViewport({ ratio: 1 });
});

test('the tooltip of a rail entry shows on hover and on focus, on its right', async ({ page }) => {
	await open(page, 'open', 1440);
	const entry = page.getByRole('link', { name: 'Deliveries', exact: true });
	const tooltip = slot(page, 'tooltip');
	await entry.hover();
	await expect(tooltip).toHaveText('Deliveries');
	expect((await tooltip.boundingBox())!.x).toBeGreaterThan(44);
	await page.mouse.move(700, 400);
	await expect(tooltip).toHaveCount(0);
	await page.getByRole('link', { name: 'Orders, 3 to check' }).focus();
	await page.keyboard.press('Tab');
	await expect(entry).toBeFocused();
	// The tooltip of the entry before it may still be fading out.
	await expect(tooltip.filter({ hasText: 'Deliveries' })).toBeVisible();
});

test('the names a screen reader gets: the label and the count apart, the badge said once', async ({ page }) => {
	await open(page, 'open', 1440);
	const names = ['All orders 128', 'Late 0', 'Archive', 'Orders, 3 to check'];
	for (const name of names) {
		await expect(page.getByRole('link', { name, exact: true })).toHaveCount(1);
	}
	// The browser's own accessibility tree, not Playwright's computation of the names.
	const cdp = await page.context().newCDPSession(page);
	const { nodes } = await cdp.send('Accessibility.getFullAXTree');
	const links = nodes.filter(({ role }) => role?.value === 'link').map(({ name }) => name?.value);
	expect(links).toEqual(expect.arrayContaining(names));
});

test('right to left: the rail is on the right, the panel slides under it', async ({ page }) => {
	await open(page, 'open', 1440);
	await page.evaluate(() => (document.documentElement.dir = 'rtl'));
	expect((await box(page, 'rail')).x).toBe(1440 - 56);
	expect((await box(page, 'main')).width).toBe(1440 - 303);
	// The panel itself moves, from its place to under the rail: the page must not just cover it.
	const lefts = await page.getByRole('button', { name: 'Side panel' }).evaluate(async (toggle: HTMLElement) => {
		toggle.click();
		const seen: number[] = [];
		const panel = document.querySelector('[data-slot=app-shell-panel]')!;
		while (seen.at(-1) !== innerWidth - 56 && seen.length < 200) {
			await new Promise((resolve) => requestAnimationFrame(resolve));
			seen.push(panel.getBoundingClientRect().left);
		}
		return seen;
	});
	expect(lefts.at(-1)).toBe(1440 - 56);
	expect(lefts.filter((left) => left > 1440 - 303 && left < 1440 - 56).length).toBeGreaterThan(1);
	expect((await box(page, 'main')).width).toBe(1440 - 56);
});

test('a long page prints whole, without the rail and the panel', async ({ page }) => {
	await open(page, 'open', 1440);
	const pdf = (await page.pdf({ format: 'A4' })).toString('latin1');
	expect(pdf.match(/\/Type\s*\/Page\b/g)?.length).toBeGreaterThan(1);
	await page.emulateMedia({ media: 'print' });
	await expect(slot(page, 'rail')).toBeHidden();
	await expect(slot(page, 'panel')).toBeHidden();
});

test('a long title of a group stays on one line', async ({ page }) => {
	await open(page, 'open', 1440);
	const title = page.getByText('Follow-up after the delivery');
	expect(await title.evaluate((el) => [el.scrollWidth > el.clientWidth, el.clientHeight])).toEqual([true, 20]);
});

test('a long label is cut, its count stays', async ({ page }) => {
	await open(page, 'open', 1440);
	const long = page.getByRole('link', { name: /second signature/ });
	const cut = await long
		.locator('span')
		.first()
		.evaluate((el) => el.scrollWidth > el.clientWidth);
	expect(cut).toBe(true);
	const [item, count] = [await long.boundingBox(), await long.getByText('1204').boundingBox()];
	expect(count!.x + count!.width).toBe(item!.x + item!.width - 8);
});

test('a long table straight in Main: the page scrolls, never the table', async ({ page }) => {
	await open(page, 'table', 1440);
	expect(await tableScrollProblems(page)).toEqual([]);
});

test.describe('panelLinkProblems', () => {
	const menu = (page: Page) => page.getByRole('button', { name: 'Open navigation' });

	for (const demo of ['open', 'closed']) {
		test(`${demo}: every link of the panel can be reached at each width`, async ({ page }) => {
			await open(page, demo, 1000);
			expect(await panelLinkProblems(page, menu(page))).toEqual([]);
			// Everything is as it was: the size, the panel, the phone navigation.
			expect(page.viewportSize()).toEqual({ width: 1000, height: 700 });
			await expect(page.getByRole('dialog')).toHaveCount(0);
			await expect(slot(page, 'panel')).toBeVisible({ visible: demo === 'open' });
		});
	}

	test('entries cut off by a box that does not scroll are caught', async ({ page }) => {
		await open(page, 'cut', 1000);
		const problems = await panelLinkProblems(page, menu(page));
		const wide = problems.filter((problem) => problem.startsWith('1440')).map((problem) => problem.split('#')[1]);
		expect(wide).toEqual(['signature', 'late', 'archive']);
	});

	test('a panel that waits for 1024 px, with no button before, is caught even if the page has the same links', async ({
		page,
	}) => {
		await open(page, 'hole', 1000);
		const problems = await panelLinkProblems(page, menu(page));
		expect(problems).toContainEqual(expect.stringMatching(/^820 px: no way to reach .*#all$/));
		expect(problems.filter((problem) => problem.startsWith('1440'))).toEqual([]);
		expect(problems).toHaveLength(10);
	});

	test('a page without a panel proves nothing: the check refuses to pass', async ({ page }) => {
		await open(page, 'no-panel', 1000);
		await expect(panelLinkProblems(page, menu(page))).rejects.toThrow('pass for nothing');
	});
});
