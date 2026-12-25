import { expect, test, type Page } from '@playwright/test';
import { tableScrollProblems } from '@radandevist/radan-ui/qa';

// docs/rules/table-scroll.md, in a real browser: jsdom has no layout.
const open = async (page: Page, demo: string, lastRow = 'A-60') => {
	await page.goto(`/?page=data-table&fixtures=${demo}`);
	await expect(page.getByRole('cell', { name: lastRow, includeHidden: true }).first()).toBeAttached();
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
