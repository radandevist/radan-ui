import { expect, test } from '@playwright/test';
import { addPanelProblems, QaSetupError } from '@radandevist/radan-ui/qa';

// `addPanelProblems` on fixtures: the drawers it must find, and the ones it must leave alone (the false alarms).
// docs/rules/adding-to-the-view.md. A browser, not jsdom: it asks the page what is visible.
const rows = (count: number, row: (index: number) => string) =>
	Array.from({ length: count }, (_, i) => row(i)).join('');
const drawer = (inner: string, attrs = 'role="dialog" aria-label="Add members"') =>
	`<div ${attrs} style="position:fixed;inset:0 0 0 auto;width:480px;background:#fff">${inner}</div>`;
const table = (count: number, cell: (index: number) => string) =>
	`<table><thead><tr><th>Name</th><th></th></tr></thead><tbody>${rows(count, (i) => `<tr><td>Person ${i}</td><td>${cell(i)}</td></tr>`)}</tbody></table>`;
const box = '<input type="checkbox" aria-label="Choose">';

const FOUND = {
	'a table of rows to select': drawer(table(6, () => box)),
	'a table of rows with a switch': drawer(table(6, () => '<button role="switch" aria-checked="false">on</button>')),
	'a table to add from, beside a search box': drawer(
		`<input type="search" aria-label="Find">${table(6, () => '<button>Add</button>')}`,
	),
	'a list of checkboxes in labels': drawer(
		`<ul>${rows(6, (i) => `<li><label><input type="checkbox"> Person ${i}</label></li>`)}</ul>`,
	),
	'a list of switches': drawer(
		`<div>${rows(7, (i) => `<div><span>Person ${i}</span><button role="switch" aria-checked="false"></button></div>`)}</div>`,
	),
	'a <dialog> element': `<dialog open aria-label="Add">${table(5, () => box)}</dialog>`,
	'rows that are a div around a label': drawer(
		`<div>${rows(6, (i) => `<div><label><input type="checkbox"> Person ${i}</label></div>`)}</div>`,
	),
	'rows whose checkbox sits in its own div': drawer(
		`<ul>${rows(6, (i) => `<li><span>Person ${i}</span><div><input type="checkbox" aria-label="Choose"></div></li>`)}</ul>`,
	),
	'a table beside a search box labelled in French': drawer(
		`<label>Rechercher <input type="text"></label>${table(6, () => '<button>Ajouter</button>')}`,
	),
	'a table beside a search box the app names itself': drawer(
		`<input type="text" aria-label="Quick" class="mine">${table(6, () => '<button>Add</button>')}`,
	),
	'rows that are themselves role="checkbox"': drawer(
		`<div>${rows(6, (i) => `<div role="checkbox" aria-checked="false" tabindex="0">Person ${i}</div>`)}</div>`,
	),
	'rows that are themselves role="option" of a multiple listbox': drawer(
		`<div role="listbox" aria-multiselectable="true">${rows(6, (i) => `<div role="option" aria-selected="false">Person ${i}</div>`)}</div>`,
	),
	'a table in an ARIA grid': drawer(
		`<div role="grid">${rows(5, (i) => `<div role="row"><span role="gridcell">P${i}</span><input type="checkbox" aria-label="x"></div>`)}</div>`,
	),
};
for (const [name, html] of Object.entries(FOUND)) {
	test(`finds ${name}`, async ({ page }) => {
		await page.setContent(html);
		const problems = await addPanelProblems(page, { search: '.mine' });
		expect(problems).toHaveLength(1);
		expect(problems[0]).toContain('built by hand: use AddPanel');
		expect(problems[0]).toContain('docs/rules/adding-to-the-view.md');
	});
}

const LEFT_ALONE = {
	'a table that only shows data': drawer(table(12, (i) => `${i * 3} €`)),
	'a table with a few checkboxes and no search': drawer(table(8, (i) => (i < 3 ? box : ''))),
	'a form with a few checkboxes and switches': drawer(
		`<form>${rows(3, () => box)}${rows(2, () => '<button role="switch" aria-checked="true"></button>')}<input type="text" aria-label="Name"></form>`,
	),
	'a settings drawer of four switches': drawer(
		`<ul>${rows(4, (i) => `<li>Setting ${i}<button role="switch" aria-checked="false"></button></li>`)}</ul>`,
	),
	'a short table beside a search box': drawer(
		`<input type="search" aria-label="Find">${table(4, () => '<button>Add</button>')}`,
	),
	'a form with five radio options': drawer(
		`<form>${rows(5, (i) => `<label><input type="radio" name="plan"> Plan ${i}</label>`)}</form>`,
	),
	'a table of radio choices': drawer(table(6, () => '<input type="radio" name="one" aria-label="Pick">')),
	// Next to a clean drawer: alone, the check would rightly say that no drawer is open.
	'a <dialog> element that is an alert dialog': `${drawer('<p>Settings</p>')}<dialog open role="alertdialog" aria-label="Add 6 people?"><ul>${rows(6, () => `<li>${box}</li>`)}</ul></dialog>`,
	'a table beside a text box that nothing names a search (give the `search` option)': drawer(
		`<input type="text" aria-label="Quick" class="mine">${table(6, () => '<button>Add</button>')}`,
	),
	'a form of five sections that each hold one checkbox': drawer(
		`<form>${rows(5, (i) => `<section><h3>Section ${i}</h3><p>What it does.</p><label><input type="checkbox"> Turn on ${i}</label></section>`)}</form>`,
	),
	'checkboxes spread over several lists': drawer(rows(3, () => `<ul>${rows(2, () => `<li>${box}</li>`)}</ul>`)),
};
for (const [name, html] of Object.entries(LEFT_ALONE)) {
	test(`leaves alone ${name}`, async ({ page }) => {
		await page.setContent(html);
		expect(await addPanelProblems(page)).toEqual([]);
	});
}

test('a fixed set of switches is let through when the app allows its drawer', async ({ page }) => {
	const set = drawer(
		`<ul>${rows(8, (i) => `<li>Permission ${i}<button role="switch" aria-checked="false"></button></li>`)}</ul>`,
		'role="dialog" aria-label="Permissions" data-fixed-set',
	);
	await page.setContent(set);
	expect(await addPanelProblems(page)).toHaveLength(1);
	// Allowed, it is the only drawer and it is skipped: nothing left to look at, so the check says so instead of passing.
	await expect(addPanelProblems(page, { allow: ['[data-fixed-set]'] })).rejects.toThrow(QaSetupError);
	await page.setContent(`${set}${drawer('<p>Other drawer</p>')}`);
	expect(await addPanelProblems(page, { allow: ['[data-fixed-set]'] })).toEqual([]);
});

test('a confirmation is not a drawer', async ({ page }) => {
	await page.setContent(
		`${drawer('<p>Settings</p>')}<div role="alertdialog" aria-label="Add 6 people?"><ul>${rows(6, () => `<li>${box}</li>`)}</ul></div>`,
	);
	expect(await addPanelProblems(page)).toEqual([]);
});

test('a hidden drawer is not looked at, and with none open it throws instead of passing for nothing', async ({
	page,
}) => {
	await page.setContent(`<div style="display:none">${drawer(table(6, () => box))}</div>`);
	await expect(addPanelProblems(page)).rejects.toThrow(QaSetupError);
	await page.setContent('<main>no drawer here</main>');
	await expect(addPanelProblems(page)).rejects.toThrow(/would pass for nothing/);
});

test("the library's own AddPanel is the right way: it is not reported, and it alone is not enough to check", async ({
	page,
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/?page=add-panel');
	await page.locator('[data-demo=many]').getByRole('button').click();
	await expect(page.getByRole('dialog', { name: 'Add members' })).toBeVisible();
	await expect(addPanelProblems(page)).rejects.toThrow(QaSetupError);
});
