// Fails when the built site is wrong. Run after `pnpm build`: it reads .output/public, the folder served under /radan-ui/.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const out = new URL('../.output/public/', import.meta.url).pathname;
const read = (file: string) => readFileSync(join(out, file), 'utf8');
const problems: string[] = [];
const expect = (ok: boolean, what: string) => ok || problems.push(what);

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
