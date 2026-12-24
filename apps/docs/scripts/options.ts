// Reads the options of every component page from its contracts, so the docs never copy them by hand.
// The page lists the types to document in its frontmatter, root first, then the compound parts:
//   types: ButtonProps, ButtonSkeletonProps as Button.Skeleton
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

import { parseTypes, type Row, readTypes } from './read-contract.ts';

const options: Record<string, Row[]> = {};
const captures: string[] = [];
const dir = new URL('../content/docs/components/', import.meta.url);
for (const file of readdirSync(dir).filter((f) => f.endsWith('.mdx'))) {
	const name = file.replace(/\.mdx?$/, '');
	if (existsSync(new URL(`../public/captures/${name}.jpg`, import.meta.url))) {
		captures.push(name);
	}
	const line = /^types:\s*(.+)$/m.exec(readFileSync(new URL(file, dir), 'utf8'))?.[1];
	if (!line) {
		throw new Error(`${file} has no \`types:\` line in its frontmatter`);
	}
	options[name] = await readTypes(name, parseTypes(line));
}
mkdirSync(new URL('../src/generated/', import.meta.url), { recursive: true });
type Generated = Record<string, Row[]> | string[];
const write = (file: string, data: Generated) =>
	writeFileSync(new URL(`../src/generated/${file}`, import.meta.url), `${JSON.stringify(data, null, '\t')}\n`);
write('options.json', options);
// The native mode shows the phone capture of a component when apps/docs/public/captures/<name>.jpg exists.
write('captures.json', captures);
