// Fails when the built site is wrong. Run after `pnpm build`: it reads .output/public, the folder served under /radan-ui/.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

import { order } from '../src/lib/catalogue.ts';
import { elementOf } from './read-contract.ts';

const out = new URL('../.output/public/', import.meta.url).pathname;
const read = (file: string) => readFileSync(join(out, file), 'utf8');
const problems: string[] = [];
const expect = (ok: boolean, what: string) => ok || problems.push(what);

// Every page of the menu is a folder with its index.html: GitHub Pages has no fallback, so a missing one is a 404.
for (const { slug } of order) {
	expect(existsSync(join(out, slug, 'index.html')), `${join(slug, 'index.html')} is missing`);
}

// An unknown address gets 404.html: the site shell, which shows « Page not found » once the router has run.
expect(existsSync(join(out, '404.html')) && /<header/.test(read('404.html')), '404.html is missing or has no layout');
if (existsSync(join(out, '404.html'))) {
	const page = read('404.html');
	expect(page.includes('Page not found'), '404.html does not say « Page not found »');
	expect(!page.includes('aria-current="page"'), '404.html marks a page as the current one');
	expect(!page.includes('Copy Markdown'), '404.html has the right column');
	expect(!page.includes('Previous and next page'), '404.html has the Previous / Next bar');
	expect(/<meta[^>]*name="robots"[^>]*content="noindex"/.test(page), '404.html is not noindex');
	expect(
		!/radan-ui<\/span><\/a><span[^>]*>\s*<span[^>]*>\/<\/span><\/span>/.test(page),
		'404.html has an empty breadcrumb',
	);
}

// The « every other prop » row names the element of the type read, not the first one of the file.
const dataTable = readFileSync(
	new URL('../../../packages/radan-ui/src/components/data-table/data-table.contract.ts', import.meta.url),
	'utf8',
);
expect(elementOf(dataTable, 'DataTableCellProps')?.[2] === 'td', 'DataTableCellProps is not read as a <td>');
expect(elementOf(dataTable, 'DataTableRowProps')?.[2] === 'tr', 'DataTableRowProps is not read as a <tr>');

// Every page has its Markdown twin, with the options table and the example code, and no JSX left.
for (const file of ['index.md', 'install.md', 'components/button.md', 'llms-full.txt']) {
	expect(existsSync(join(out, file)), `${file} is missing`);
	if (existsSync(join(out, file))) {
		expect(!/<(Playground|Notice|Platform|Home)[ >/]/.test(read(file)), `${file} still holds a site tag`);
	}
}
const button = read('components/button.md');
expect(/\| Option \| Type \| Default \| Explanation \|/.test(button), 'button.md has no options table');
expect(
	/\| `loading` \| `boolean` \| `false` \| .*spinner/.test(button),
	'button.md has no row for loading, with its explanation',
);
expect(
	/\| `Button\.Skeleton` \| `part` \|/.test(button) && /\| `size` \| `[^`]*, on Button\.Skeleton` \|/.test(button),
	'button.md has no row for the part Button.Skeleton and its options',
);
expect(!/ButtonSize/.test(button), 'button.md shows the alias ButtonSize instead of its values');
expect(
	/```tsx\nimport \{ Button \} from '@radandevist\/radan-ui\/button';/.test(button),
	'button.md has no example code',
);

// llms.txt lists the three pages, under the base.
const llms = read('llms.txt');
for (const page of ['/radan-ui/index.md', '/radan-ui/install.md', '/radan-ui/components/button.md']) {
	expect(llms.includes(`](${page})`), `llms.txt does not list ${page}`);
}

// The search index holds the options, each with its anchor.
// SAFETY: the shape of the Orama export, as fumadocs-core writes it; a different shape fails the check below.
const search = JSON.parse(read('api/search')) as {
	docs: { docs: Record<string, { url: string; content: string; type: string }> };
};
const records = Object.values(search.docs.docs);
expect(
	records.some((r) => r.type === 'heading' && r.content === 'loading' && r.url === '/components/button#o-loading'),
	'the search index has no option « loading »',
);

// The pages of a static site fetch their data under the base, not from the root of the domain.
const scripts = readdirSync(join(out, 'assets')).filter((f) => f.endsWith('.js'));
expect(
	scripts.some((f) => /fetch\(`\/radan-ui\/`\s*\+/.test(read(join('assets', f)))),
	'no script fetches the static cache under /radan-ui/ (the static-cache-base patch)',
);

// No raw site tag (`<Playground … />`) in the index.
expect(
	!records.some((r) => r.content.trimStart().startsWith('<')),
	'the search index holds raw JSX: ' + records.find((r) => r.content.trimStart().startsWith('<'))?.content,
);

// Every asset link of every page starts with the base: a link to the domain root breaks on GitHub Pages.
const pages = (dir: string): string[] =>
	readdirSync(join(out, dir)).flatMap((f) => {
		if (statSync(join(out, dir, f)).isDirectory()) {
			return pages(join(dir, f));
		}
		return f.endsWith('.html') ? [join(dir, f)] : [];
	});
for (const file of pages('')) {
	for (const [, url] of read(file).matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
		expect(url!.startsWith('/radan-ui/'), `${file}: "${url}" does not start with /radan-ui/`);
	}
}

if (problems.length) {
	console.error(problems.map((p) => `- ${p}`).join('\n'));
	process.exit(1);
}
console.log(`docs output ok (${records.length} search records)`);
