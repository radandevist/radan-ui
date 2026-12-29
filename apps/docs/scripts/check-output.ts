// Fails when the built site is wrong. Run after `pnpm build`: it reads .output/public, the folder served under /radan-ui/.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

import { component, palette, semantic } from '../../../packages/radan-ui/src/theme/tokens.ts';
import only from '../src/generated/only.json' with { type: 'json' };
import options from '../src/generated/options.json' with { type: 'json' };
import { leads, order, start } from '../src/lib/catalogue.ts';
import { entryOf } from '../src/lib/entry.ts';
import { radii, shadows, statuses, statusParts, swatches } from '../src/lib/theme-names.ts';
import { elementOf } from './read-contract.ts';

const out = new URL('../.output/public/', import.meta.url).pathname;
const read = (file: string) => readFileSync(join(out, file), 'utf8');
const problems: string[] = [];
const expect = (ok: boolean, what: string) => ok || problems.push(what);

// Every page of the menu is a folder with its index.html: GitHub Pages has no fallback, so a missing one is a 404.
for (const { slug } of order) {
	expect(existsSync(join(out, slug, 'index.html')), `${join(slug, 'index.html')} is missing`);
}

// Every page holds its title: the h1 (the overview is « radan-ui »).
for (const { name, slug } of order) {
	const file = join(out, slug, 'index.html');
	if (existsSync(file)) {
		const title = slug === '' ? 'radan-ui' : name;
		expect(
			new RegExp(`<h1[^>]*>${title}</h1>`).test(readFileSync(file, 'utf8')),
			`${join(slug, 'index.html')} has no h1 « ${title} »`,
		);
	}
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

// Every page has its Markdown twin, no JSX left. The tags of the site are listed once here.
const tags = /<(Playground|Notice|Platform|Home|Swatches|StatusSwatches|RadiusSamples|ShadowSamples|TypeSamples)[ >/]/;
const twin = (slug: string) => `${slug || 'index'}.md`;
for (const file of [...order.map((p) => twin(p.slug)), 'llms-full.txt']) {
	expect(existsSync(join(out, file)), `${file} is missing`);
	if (existsSync(join(out, file))) {
		expect(!tags.test(read(file)), `${file} still holds a site tag`);
	}
}

// A code span never runs over several lines in a page's source: the formatter re-wraps it, its braces then run as code and
// the built page loses it (« `search=` andonSaved= »). Long code goes in a fenced block, outside the Notice.
const content = new URL('../content/docs/', import.meta.url).pathname;
const docSources = (dir: string): string[] => {
	const found: string[] = [];
	for (const name of readdirSync(dir)) {
		if (statSync(join(dir, name)).isDirectory()) {
			found.push(...docSources(join(dir, name)));
		} else if (name.endsWith('.mdx')) {
			found.push(join(dir, name));
		}
	}
	return found;
};
for (const file of docSources(content)) {
	const prose = readFileSync(file, 'utf8').replace(/```[\s\S]*?```/g, '');
	expect(
		![...prose.matchAll(/`[^`]+`/g)].some(([span]) => span.includes('\n')),
		`${file.slice(content.length)} has a code span over several lines`,
	);
}

// A component page: the options table with a row for every option read from the contract, and the example code.
const table = '| Option | Type | Default | Explanation |';
for (const [name, rows] of Object.entries(options)) {
	const md = existsSync(join(out, `components/${name}.md`)) ? read(`components/${name}.md`) : '';
	expect(md.includes(table), `${name}.md has no options table`);
	for (const row of rows) {
		expect(md.includes(`| \`${row.name}\` |`), `${name}.md has no row for ${row.name}`);
		expect(
			row.text === '' || md.includes(row.text.replace(/\|/g, '\\|').replace(/\n/g, ' ')),
			`${name}.md lacks the explanation of ${row.name}`,
		);
	}
	expect(
		new RegExp(`\`\`\`tsx\nimport \\{ [\\w, ]+ \\} from '@radandevist/radan-ui/${entryOf(name)}';`).test(md),
		`${name}.md has no example code`,
	);
	expect(
		!rows.some((row) => row.text === '' && row.type !== 'part'),
		`${name}: an option has no explanation in its contract`,
	);
}
const button = read('components/button.md');
expect(
	/\| `loading` \| `boolean` \| `false` \| .*spinner/.test(button),
	'button.md has no row for loading, with its explanation',
);
expect(
	/\| `Button\.Skeleton` \| `part` \|/.test(button) && /\| `size` \| `[^`]*, on Button\.Skeleton` \|/.test(button),
	'button.md has no row for the part Button.Skeleton and its options',
);
expect(!/ButtonSize/.test(button), 'button.md shows the alias ButtonSize instead of its values');
// Both « size » rows list the sizes small to large, from one source.
expect(
	(
		button.match(/'xs' \\\| 'sm' \\\| 'default' \\\| 'lg' \\\| 'icon-xs' \\\| 'icon-sm' \\\| 'icon' \\\| 'icon-lg'/g) ??
		[]
	).length === 2,
	'the two size rows of button.md do not list the sizes small to large',
);
// A page that says one thing per platform carries both leads, in its twin and in llms-full.
for (const [slug, lead] of leads) {
	for (const file of [twin(slug), 'llms-full.txt']) {
		expect(
			read(file).includes(lead.web) && read(file).includes(lead.native),
			`${file} lacks the web or the native lead of ${slug}`,
		);
	}
	const front = readFileSync(new URL(`../content/docs/${slug}.mdx`, import.meta.url), 'utf8');
	expect(
		front.includes(`description: ${lead.web}`),
		`${slug}.mdx: its description is not the web lead of catalogue.ts`,
	);
}

// The Start pages: their sections are in the twin.
const sections = {
	theme: [
		'## Colours',
		'## Dark mode',
		'## Radius',
		'## Shadows',
		'## Typography',
		'## Density',
		'## Motion',
		'## Change a value',
	],
	'page-transitions': ['## The rules', 'createPageTransitions'],
	'for-ai-agents': ['## Copy Markdown', '## The rules of the library', '/radan-ui/llms-full.txt'],
} satisfies Record<string, string[]>;
for (const [slug, parts] of Object.entries(sections)) {
	const md = existsSync(join(out, twin(slug))) ? read(twin(slug)) : '';
	for (const part of parts) {
		expect(md.includes(part), `${twin(slug)} lacks « ${part} »`);
	}
}
expect(
	start.every((p) => p.slug !== undefined),
	'a Start page has no slug',
);

// « What is new » follows the changelog: the newest version first, every version, the links kept.
const changelog = readFileSync(new URL('../../../packages/radan-ui/CHANGELOG.md', import.meta.url), 'utf8');
const versions = [...changelog.matchAll(/^## (\S+)$/gm)].map((m) => m[1]!);
const news = existsSync(join(out, 'what-is-new.md')) ? read('what-is-new.md') : '';
expect(
	JSON.stringify([...news.matchAll(/^## (\S+)/gm)].map((m) => m[1])) === JSON.stringify(versions),
	'what-is-new.md does not list the versions of the changelog, newest first',
);
expect(
	/\]\(https:\/\/github\.com\/radandevist\/radan-ui\/pull\/\d+\)/.test(news),
	'what-is-new.md lost the links of the changelog',
);

// The Theme page only prints what the theme has.
const tokens = new Set([...Object.keys(palette), ...Object.keys(semantic.light)]);
for (const name of Object.values(swatches).flat()) {
	expect(tokens.has(name), `theme: « ${name} » is not a token of the library`);
}
for (const tone of statuses) {
	for (const part of statusParts) {
		expect(tokens.has(`status-${tone}-${part}`), `theme: status-${tone}-${part} is not a token`);
	}
}
for (const { token } of [...radii, ...shadows]) {
	expect(tokens.has(token) || token in component, `theme: « ${token} » is not a token of the library`);
}

// Every `--radan-ui-*` name written in the text of the page exists too, and so does every `status-*` name.
const themeText = read('theme.md');
for (const [, name] of themeText.matchAll(/--radan-ui-([\w-]+)/g)) {
	expect(tokens.has(name!) || name! in component, `theme.md: « --radan-ui-${name} » is not a token of the library`);
}
for (const [, name] of themeText.matchAll(/`(status-[a-z][\w-]*)`/g)) {
	expect(
		tokens.has(name!) || /^status-(success|warning)$/.test(name!),
		`theme.md: « ${name} » is not a token of the library`,
	);
}
expect(!/ease-(enter|exit)/.test(themeText), 'theme.md prints an easing name that the theme does not define');

// llms.txt lists every page, under the base.
const llms = read('llms.txt');
for (const page of order.map((p) => `/radan-ui/${twin(p.slug)}`)) {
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

// A multi-line web-only Notice (LoadGuard) is one record with line breaks: it must count as web-only, and no sentence is both.
const collapse = (t: string) => t.replace(/`/g, '').replace(/\s+/g, ' ').trim();
for (const platform of ['web', 'native'] as const) {
	const other = platform === 'web' ? 'native' : 'web';
	for (const r of records.filter((x) => x.type === 'text' && only[platform].includes(collapse(x.content)))) {
		expect(!only[other].includes(collapse(r.content)), `a ${platform} block repeats ${other} text`);
	}
}
expect(
	records.some((r) => r.type === 'text' && r.content.includes('undoes both') && only.web.includes(collapse(r.content))),
	'the web-only LoadGuard Notice is not a web-only sentence: Native search would quote it',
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
