// Reads the options of every component page from its contracts, so the docs never copy them by hand.
// The page lists the types to document in its frontmatter, root first, then the compound parts:
//   types: ButtonProps, ButtonSkeletonProps as Button.Skeleton
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

import { listComponents } from '../../../packages/radan-ui/scripts/components.ts';
import { entryOf } from '../src/lib/entry.ts';
import { changelogMdx } from './changelog.ts';
import { parseTypes, type Row, readTypes } from './read-contract.ts';

const options: Record<string, Row[]> = {};
const captures: string[] = [];
const written: string[] = [];
// The sentences that only one platform shows, so the search never quotes the other platform's text.
const only: Record<'web' | 'native', string[]> = { web: [], native: [] };
const plain = (line: string) =>
	line
		.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
		.replace(/[`*]/g, '')
		.trim();
const collect = (text: string) => {
	for (const [, platform, body] of text.matchAll(/<Platform (web|native)>\n([\s\S]*?)<\/Platform>/g)) {
		const prose = body!.replace(/```[\s\S]*?```/g, '').replace(/^\s*<\/?\w[^>]*>\s*$/gm, '\n');
		// SAFETY: the regex only matches `web` or `native`.
		only[platform as 'web' | 'native'].push(
			...prose
				.split(/\n\s*\n/)
				.map((p) => plain(p.replace(/\s+/g, ' ')))
				.filter((l) => l && !l.startsWith('<') && !l.startsWith('#')),
		);
	}
};
const docs = new URL('../content/docs/', import.meta.url);
for (const f of [...readdirSync(docs), ...readdirSync(new URL('components/', docs)).map((x) => `components/${x}`)]) {
	if (f.endsWith('.mdx')) {
		collect(readFileSync(new URL(f, docs), 'utf8'));
	}
}
const dir = new URL('../content/docs/components/', import.meta.url);
for (const file of readdirSync(dir).filter((f) => f.endsWith('.mdx'))) {
	const name = file.replace(/\.mdx?$/, '');
	written.push(name);
	if (existsSync(new URL(`../public/captures/${name}.jpg`, import.meta.url))) {
		captures.push(name);
	}
	const front = /^---\n([\s\S]*?)\n---/.exec(readFileSync(new URL(file, dir), 'utf8'))?.[1] ?? '';
	const line = /^types:\s*(.+)$/m.exec(front)?.[1];
	if (!line) {
		throw new Error(`${file} has no \`types:\` line in its frontmatter`);
	}
	if (!existsSync(new URL(`../../../packages/radan-ui/src/components/${entryOf(name)}/`, import.meta.url))) {
		throw new Error(
			`Docs page components/${file} names no component: no folder src/components/${entryOf(name)}. Rename or delete the page.`,
		);
	}
	try {
		options[name] = await readTypes(entryOf(name), parseTypes(line));
	} catch (error) {
		throw new Error(`components/${file}: ${error instanceof Error ? error.message : error} Fix its \`types:\` line.`, {
			cause: error,
		});
	}
}
// « What is new » is written from the changelog of the package, each time.
writeFileSync(new URL('../content/docs/what-is-new.mdx', import.meta.url), changelogMdx());
mkdirSync(new URL('../src/generated/', import.meta.url), { recursive: true });
type Generated = Record<string, Row[]> | string[];
const write = (file: string, data: Generated) =>
	writeFileSync(new URL(`../src/generated/${file}`, import.meta.url), `${JSON.stringify(data, null, '\t')}\n`);
write('options.json', options);
// The native mode shows the phone capture of a component when apps/docs/public/captures/<name>.jpg exists.
write('captures.json', captures);
// The component pages that exist: the menu greys the others.
write('written.json', written);
// The components that have no native version, with the reason: the native mode says it instead of showing options.
writeFileSync(
	new URL('../src/generated/web-only.json', import.meta.url),
	readFileSync(new URL('../../../packages/radan-ui/src/components/web-only.json', import.meta.url)),
);
// The same for what exports no component (the router adapter, LoadGuard): web by construction.
writeFileSync(
	new URL('../src/generated/headless.json', import.meta.url),
	readFileSync(new URL('../../../packages/radan-ui/src/components/headless.json', import.meta.url)),
);
writeFileSync(new URL('../src/generated/only.json', import.meta.url), `${JSON.stringify(only, null, '\t')}\n`);
// Guard: the components of the package, the pages, the menu list (meta.json) and the catalogue are the same list (it runs in the build, so in `pnpm check`).
const folders = listComponents();
// The catalogue reads the files written above, so it is imported last.
const { groups, slugOf } = await import('../src/lib/catalogue.ts');
const names = groups.flatMap((g) => g.items);
const slugs = names.map(slugOf);
const pascal = (f: string) => f.replace(/(^|-)(\w)/g, (_, __, c: string) => c.toUpperCase());
// SAFETY: meta.json is ours, `pages` is a list of slugs.
const meta: string[] = JSON.parse(readFileSync(new URL('meta.json', dir), 'utf8')).pages;
const problems = [
	...names.filter((n, i) => names.indexOf(n) !== i).map((n) => `The catalogue lists « ${n} » twice in catalogue.ts.`),
	...folders.flatMap((f) => {
		// The page name of a folder: the catalogue slug, else the page that exists, else the folder (the adapter has its own slug).
		const slug = slugs.find((s) => entryOf(s) === f) ?? written.find((w) => entryOf(w) === f) ?? f;
		return [
			...(written.includes(slug)
				? []
				: [
						`Component « ${f} » has no docs page: add apps/docs/content/docs/components/${slug}.mdx (copy stepper.mdx).`,
					]),
			...(slugs.includes(slug)
				? []
				: [
						`Component « ${f} » is not in the catalogue: add an entry whose slug is « ${slug} »${slug === f ? ` (« ${pascal(f)} »)` : ''} to a group of apps/docs/src/lib/catalogue.ts.`,
					]),
		];
	}),
	...slugs.flatMap((s, i) =>
		folders.includes(entryOf(s))
			? []
			: [
					`The catalogue lists « ${names[i]} » but src/components/${entryOf(s)} does not exist: fix or remove it in catalogue.ts.`,
				],
	),
	// A page that is not a slug while its folder is catalogued under another slug is an orphan (menu, order and check-output skip it).
	...written.flatMap((w) => {
		const slug = slugs.find((s) => entryOf(s) === entryOf(w));
		if (slug && !slugs.includes(w)) {
			return [`Docs page components/${w}.mdx must be named ${slug}.mdx (the catalogue slug), or deleted.`];
		}
		return [];
	}),
	// Every catalogue slug has its page (the folder message above covers the first slug of each folder).
	...slugs
		.filter((s) => !written.includes(s) && slugs.find((o) => entryOf(o) === entryOf(s)) !== s)
		.map((s) => `The catalogue slug « ${s} » has no docs page: add apps/docs/content/docs/components/${s}.mdx.`),
	...written
		.filter((w) => !meta.includes(w))
		.map((w) => `Page « ${w} » is not in \`pages\` of apps/docs/content/docs/components/meta.json: add it.`),
	...meta
		.filter((m) => !written.includes(m))
		.map(
			(m) =>
				`apps/docs/content/docs/components/meta.json lists « ${m} » but components/${m}.mdx does not exist: remove it.`,
		),
];
if (problems.length) {
	throw new Error(`The docs and the components do not match:\n- ${problems.join('\n- ')}`);
}
