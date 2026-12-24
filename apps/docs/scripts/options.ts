// Reads the options of every component page from its contract, so the docs never copy them by hand.
// Convention: content/docs/components/<name>.mdx  <-  packages/radan-ui/src/components/<name>/<name>.contract.ts, type <Name>Props.
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';

import { createGenerator } from 'fumadocs-typescript';

const root = new URL('../../../packages/radan-ui/', import.meta.url);
const generator = createGenerator({ tsconfigPath: new URL('tsconfig.json', root).pathname });
const pascal = (s: string) => s.replace(/(^|-)(\w)/g, (_, __, c: string) => c.toUpperCase());

const options: Record<string, unknown[]> = {};
const captures: string[] = [];
for (const file of readdirSync(new URL('../content/docs/components/', import.meta.url)).filter((f) =>
	f.endsWith('.mdx'),
)) {
	const name = file.replace(/\.mdx?$/, '');
	if (existsSync(new URL(`../public/captures/${name}.jpg`, import.meta.url))) {
		captures.push(name);
	}
	const path = new URL(`src/components/${name}/${name}.contract.ts`, root).pathname;
	const [doc] = await generator.generateDocumentation({ path }, `${pascal(name)}Props`);
	if (!doc) {
		throw new Error(`No ${pascal(name)}Props in ${path}`);
	}
	options[name] = doc.entries.map((e) => ({
		name: e.name,
		type: e.type.replace(/ \| undefined$/, '').replace(/^\((.*)\)$/, '$1'),
		required: e.required,
		default: e.tags.find((t) => t.name === 'default')?.text.trim(),
		text: e.description.trim(),
	}));
}
mkdirSync(new URL('../src/generated/', import.meta.url), { recursive: true });
type Generated = Record<string, unknown[]> | string[];
const write = (file: string, data: Generated) =>
	writeFileSync(new URL(`../src/generated/${file}`, import.meta.url), `${JSON.stringify(data, null, '\t')}\n`);
write('options.json', options);
// The native mode shows the phone capture of a component when apps/docs/public/captures/<name>.jpg exists.
write('captures.json', captures);
