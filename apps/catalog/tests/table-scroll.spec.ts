import { expect, test } from '@playwright/test';
import { tableScrollProblems } from '@radandevist/radan-ui/qa';

// docs/rules/table-scroll.md, in a real browser: jsdom has no layout.
const open = (demo: string) => `/?page=data-table&fixtures=${demo}`;

test.beforeEach(async ({ page }) => {
	await page.setViewportSize({ width: 1000, height: 700 });
});

for (const demo of ['window', 'page', 'drawer', 'card']) {
	test(`${demo}: it scrolls, the rows never do, the header stays`, async ({ page }) => {
		await page.goto(open(demo));
		await expect(page.getByRole('cell', { name: 'A-60' }).first()).toBeAttached();
		expect(await tableScrollProblems(page)).toEqual([]);
	});
}

test('a parent of fixed height is caught', async ({ page }) => {
	await page.goto(open('fixed'));
	await expect(page.getByRole('cell', { name: 'A-60' }).first()).toBeAttached();
	expect(await tableScrollProblems(page)).toEqual([expect.stringContaining('the rows scroll inside the table')]);
});

test('a card that clips with overflow-hidden is caught', async ({ page }) => {
	await page.goto(open('clipped'));
	await expect(page.getByRole('cell', { name: 'A-60' }).first()).toBeAttached();
	expect(await tableScrollProblems(page)).toEqual(['the header leaves the screen when the page scrolls']);
});

test('a short table proves nothing: the check refuses to pass', async ({ page }) => {
	await page.goto(open('short'));
	await expect(page.getByRole('cell', { name: 'A-3' }).first()).toBeAttached();
	await expect(tableScrollProblems(page)).rejects.toThrow('seed more rows');
});
