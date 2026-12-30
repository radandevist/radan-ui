import { expect, test, type Page } from '@playwright/test';
import { tableScrollProblems } from '@radandevist/radan-ui/qa';

// docs/rules/table-scroll.md, in a real browser: jsdom has no layout.
const open = async (page: Page, demo: string, lastRow = 'A-60') => {
	await page.goto(`/?page=data-table&fixtures=${demo}`);
	const name = { name: lastRow, includeHidden: true };
	await expect(page.getByRole('cell', name).or(page.getByRole('gridcell', name)).first()).toBeAttached();
};

test.beforeEach(async ({ page }) => {
	await page.setViewportSize({ width: 1000, height: 700 });
});

for (const demo of ['window', 'page', 'toolbar', 'drawer', 'card']) {
	test(`${demo}: it scrolls, the rows never do, the header and the totals stay in sight`, async ({ page }) => {
		await open(page, demo);
		expect(await tableScrollProblems(page)).toEqual([]);
	});
}

test('<body> as the scroller is the page', async ({ page }) => {
	await open(page, 'window');
	await page.addStyleTag({ content: 'html{overflow:hidden;height:100%}body{overflow-y:auto;height:100%}' });
	expect(await tableScrollProblems(page)).toEqual([]);
});

const BROKEN = [
	['fixed', 'the rows scroll inside the table'],
	['boxed', 'the rows scroll in a box inside the page, <div class="max-h-96 overflow-y-auto p-8">'],
	['boxed-dialog', 'the rows scroll in a box inside the page, <div class="max-h-96'],
	['sideways', '<div class="overflow-x-auto rounded-card border"> holds the header'],
	['clipped', '<div class="overflow-hidden rounded-card border p-4"> holds the header'],
	['cut', '<div class="h-96 overflow-clip"> cuts the rows off'],
	['covered', 'the header does not stay in sight: <div class="sticky'],
	['totals', 'the totals do not stay on screen'],
] as const;
for (const [demo, message] of BROKEN) {
	test(`${demo} is caught: ${message}`, async ({ page }) => {
		await open(page, demo);
		const problems = await tableScrollProblems(page);
		expect(problems).toEqual([expect.stringContaining(`table "Code": ${message}`)]);
		expect(problems[0]).toContain('docs/rules/table-scroll.md');
	});
}

test('it refuses to pass for nothing, and says why', async ({ page }) => {
	await open(page, 'short', 'A-3');
	await expect(tableScrollProblems(page)).rejects.toThrow('seed more rows');
	await open(page, 'page');
	await page.setViewportSize({ width: 390, height: 844 });
	await expect(tableScrollProblems(page)).rejects.toThrow('below md');
	await page.goto('/?page=tokens');
	await expect(tableScrollProblems(page)).rejects.toThrow('no DataTable on this page');
});

test('the header, the rows and the totals line up, at the start and after a sideways scroll', async ({ page }) => {
	await open(page, 'page');
	const edges = () =>
		page.evaluate(() =>
			['th', 'div:has(> table tr[data-spacer]) tr:first-child td', '[data-grid-foot] td'].map((cells) =>
				[...document.querySelectorAll(cells)].slice(0, 4).map((cell) => {
					const { left, right } = cell.getBoundingClientRect();
					return [Math.round(left), Math.round(right)];
				}),
			),
		);
	const rows = page.locator('div:has(> table tr[data-spacer])');
	for (const left of [0, 200]) {
		await rows.evaluate((el, x) => el.scrollTo({ left: x, behavior: 'instant' }), left);
		await expect.poll(() => page.locator('div:has(> table > thead)').evaluate((el) => el.scrollLeft)).toBe(left);
		const [head, body, foot] = await edges();
		expect(head).toHaveLength(4);
		expect(body).toEqual(head);
		expect(foot).toEqual(head);
	}
});

test('a short table keeps its vertical lines down to the totals', async ({ page }) => {
	await open(page, 'short', 'A-3');
	const gap = await page.evaluate(() => {
		const spacer = document.querySelector('tr[data-spacer] td')?.getBoundingClientRect();
		const foot = document.querySelector('[data-grid-foot]')?.getBoundingClientRect();
		return spacer && foot ? { height: spacer.height, gap: foot.top - spacer.bottom } : null;
	});
	expect(gap?.height).toBeGreaterThan(100);
	expect(Math.abs(gap?.gap ?? 99)).toBeLessThan(2);
});

// The sideways scroll near an edge, with a real mouse and wheel: it helps a resting pointer and never fights the person.
test.describe('edge scroll', () => {
	const scroller = (page: Page) => page.locator('div:has(> table tr[data-spacer])');
	const left = (page: Page) => scroller(page).evaluate((el) => el.scrollLeft);
	const box = async (page: Page) => {
		const b = await scroller(page).boundingBox();
		if (!b) {
			throw new Error('no table');
		}
		return b;
	};
	const settle = async (page: Page): Promise<[number, number]> => {
		const before = await left(page);
		await page.waitForTimeout(250);
		return [before, await left(page)];
	};

	test('a resting pointer near the right edge scrolls the table', async ({ page }) => {
		await open(page, 'page');
		const b = await box(page);
		await page.mouse.move(b.x + b.width - 40, b.y + 100);
		await expect.poll(() => left(page)).toBeGreaterThan(100);
	});

	test('over the pinned first column the table is left where the person put it', async ({ page }) => {
		await open(page, 'page');
		await scroller(page).evaluate((el) => el.scrollTo({ left: 200, behavior: 'instant' }));
		const b = await box(page);
		await page.mouse.move(b.x + 40, b.y + 100);
		await page.waitForTimeout(400);
		expect(await left(page)).toBe(200);
	});

	test('a sideways wheel stops it until the pointer has left the zone', async ({ page }) => {
		await open(page, 'page');
		const b = await box(page);
		await page.mouse.move(b.x + b.width - 40, b.y + 100);
		await expect.poll(() => left(page)).toBeGreaterThan(50);
		await page.mouse.wheel(-150, 0);
		await page.waitForTimeout(100);
		const [before, after] = await settle(page);
		expect(after).toBe(before);
		await page.mouse.move(b.x + b.width - 30, b.y + 100);
		const [still, later] = await settle(page);
		expect(later).toBe(still);
		// Out of the zone and back in: it scrolls again.
		await page.mouse.move(b.x + b.width / 2, b.y + 100);
		await page.mouse.move(b.x + b.width - 40, b.y + 100);
		await expect.poll(() => left(page)).toBeGreaterThan(after);
	});

	test('a press (a click on a control, a drag) stops it', async ({ page }) => {
		await open(page, 'page');
		const b = await box(page);
		await page.mouse.move(b.x + b.width - 40, b.y + 100);
		await expect.poll(() => left(page)).toBeGreaterThan(50);
		await page.mouse.down();
		await page.waitForTimeout(50);
		const [before, after] = await settle(page);
		expect(after).toBe(before);
		await page.mouse.up();
	});

	test('it comes back too: the left zone starts at the pinned cell, whatever its width', async ({ page }) => {
		await open(page, 'page');
		const b = await box(page);
		await page.mouse.move(b.x + b.width - 40, b.y + 100);
		await expect.poll(() => left(page)).toBeGreaterThan(200);
		const far = await left(page);
		// The pinned first column is 300 px: its right edge, plus 40.
		await page.mouse.move(b.x + 340, b.y + 100);
		await expect.poll(() => left(page)).toBeLessThan(far - 150);
	});

	test('the stop holds after the page scrolls under a pointer that has not moved', async ({ page }) => {
		await open(page, 'page');
		const b = await box(page);
		await page.mouse.move(b.x + b.width - 40, b.y + 100);
		await expect.poll(() => left(page)).toBeGreaterThan(200);
		await page.mouse.wheel(-150, 0);
		await page.waitForTimeout(100);
		// A few notches down: the page scrolls, the table ignores the pointer meanwhile and the browser sends a leave.
		for (let i = 0; i < 6; i++) {
			await page.mouse.wheel(0, 100);
			await page.waitForTimeout(30);
		}
		await page.waitForTimeout(1500);
		const held = await left(page);
		await page.mouse.move(b.x + b.width - 38, b.y + 100);
		const [before, after] = await settle(page);
		expect(before).toBe(held);
		expect(after).toBe(held);
	});

	test('shift+wheel, the mouse way to go sideways, stops it', async ({ page }) => {
		await open(page, 'page');
		const b = await box(page);
		await page.mouse.move(b.x + b.width - 40, b.y + 100);
		await expect.poll(() => left(page)).toBeGreaterThan(200);
		await page.keyboard.down('Shift');
		await page.mouse.wheel(0, -100);
		await page.keyboard.up('Shift');
		await page.waitForTimeout(100);
		const [before, after] = await settle(page);
		expect(after).toBe(before);
	});

	test('a key that moves the focus in a grid stops it: the focused cell is not pushed off', async ({ page }) => {
		await open(page, 'grid');
		const b = await box(page);
		await page.getByRole('gridcell', { name: 'A-1' }).first().focus();
		await page.mouse.move(b.x + b.width / 2, b.y + 100);
		await page.mouse.move(b.x + b.width - 40, b.y + 100);
		await expect.poll(() => left(page)).toBeGreaterThan(40);
		await page.keyboard.press('ArrowRight');
		const [before, after] = await settle(page);
		expect(after).toBe(before);
	});

	test('a drag that starts in the middle and ends in the zone does not start it', async ({ page }) => {
		await open(page, 'page');
		const b = await box(page);
		await page.mouse.move(b.x + b.width / 2, b.y + 100);
		await page.mouse.down();
		await page.mouse.move(b.x + b.width - 40, b.y + 100, { steps: 5 });
		await page.waitForTimeout(400);
		await page.mouse.up();
		// The drag itself may select text, never scroll by itself: the table sits where the browser's own autoscroll put it.
		expect(await left(page)).toBeLessThan(5);
	});

	test('from the zone to the pinned header, the totals, or a wheel of the page: it stands still', async ({ page }) => {
		await open(page, 'page');
		const b = await box(page);
		const zone = () => page.mouse.move(b.x + b.width - 40, b.y + 100);
		const still = async () => {
			await page.waitForTimeout(150);
			const [before, after] = await settle(page);
			expect(after).toBe(before);
		};
		// To the pinned header: it lies over the box, the browser sends a leave from inside the box's rectangle.
		await zone();
		await expect.poll(() => left(page)).toBeGreaterThan(40);
		await page.getByRole('columnheader').nth(1).hover();
		await still();
		// To the pinned totals.
		await page.mouse.move(b.x + 5, b.y + 5);
		await page.evaluate(() => document.querySelector('[data-grid-foot]')?.scrollIntoView({ block: 'end' }));
		await zone();
		await page.locator('[data-grid-foot]').hover();
		await still();
		// A wheel down of the page with the pointer in the zone.
		await page.mouse.move(b.x + b.width / 2, b.y + 100);
		await zone();
		await page.waitForTimeout(100);
		for (let i = 0; i < 4; i++) {
			await page.mouse.wheel(0, 100);
			await page.waitForTimeout(30);
		}
		await still();
	});

	test('with reduced motion nothing moves by itself', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await open(page, 'page');
		const b = await box(page);
		await page.mouse.move(b.x + b.width - 40, b.y + 100);
		await page.waitForTimeout(400);
		expect(await left(page)).toBe(0);
	});
});
