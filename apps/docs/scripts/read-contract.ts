// Turns contract types into option rows, so the docs never copy them by hand.
import { readdirSync, readFileSync } from 'node:fs';

import { createGenerator } from 'fumadocs-typescript';

export type Row = {
	/** The anchor of the row in the page: `o-loading`, `o-Button.Skeleton`, `o-Button.Skeleton-size`. */
	id: string;
	/** What a control is named after: the option name, or `Part.name` for an option of a part. */
	key: string;
	name: string;
	/** Heading shown in « On this page » and in the search. */
	label: string;
	type: string;
	required: boolean;
	default?: string;
	text: string;
	/** The compound part the row belongs to, or the part itself when `type` is `part`. */
	part?: string;
	/** Only on the web: hidden in native mode. */
	web?: boolean;
	/** Only on native: hidden in web mode. */
	native?: boolean;
};

const root = new URL('../../../packages/radan-ui/', import.meta.url);
const generator = createGenerator({ tsconfigPath: new URL('tsconfig.json', root).pathname });

/** `types: ButtonProps, ButtonSkeletonProps as Button.Skeleton` (page frontmatter) -> one entry per type. */
export const parseTypes = (line: string) =>
	line
		.split(',')
		.map((s) => s.trim())
		.filter(Boolean)
		.map((s) => {
			const [type = '', part] = s.split(/\s+as\s+/);
			return { type, part };
		});

// The contract file that declares a type, whatever its name: `page-transition` has several.
const contractOf = (component: string, type: string) => {
	const dir = new URL(`src/components/${component}/`, root);
	for (const f of readdirSync(dir).filter((x) => x.endsWith('.contract.ts'))) {
		if (new RegExp(`export type ${type}\\b`).test(readFileSync(new URL(f, dir), 'utf8'))) {
			return new URL(f, dir).pathname;
		}
	}
	throw new Error(`No exported type ${type} in a contract of ${component}`);
};

/** The `ComponentProps<'x'>` of the declaration of one type (up to the next export), not the first of the file. */
export const elementOf = (source: string, type: string) => {
	const from = new RegExp(`export type ${type}\\b`).exec(source)?.index ?? 0;
	const rest = source.slice(from + 1);
	const body = source.slice(from, from + 1 + (rest.search(/^export /m) < 0 ? rest.length : rest.search(/^export /m)));
	return /(ComponentProps(?:WithRef|WithoutRef)?)<'(\w+)'>/.exec(body);
};

// Every contract of the library: an alias may be declared in the contract of another component.
const contracts = readdirSync(new URL('src/components/', root), { recursive: true, encoding: 'utf8' })
	.filter((f) => f.endsWith('.contract.ts'))
	.map((f) => readFileSync(new URL(`src/components/${f}`, root), 'utf8'));
const literal = String.raw`(?:'[^']*'|-?\d+(?:\.\d+)?)`;

/** `export type Size = 'a' | 'b'` (or numbers, or a one-line function type), in any contract -> its definition, so a row never shows an alias the reader cannot open. */
const expand = (type: string) => {
	if (!/^\w+$/.test(type)) {
		return type;
	}
	const re = new RegExp(`export type ${type} =\\s*(?:\\|\\s*)?(${literal}(?:\\s*\\|\\s*${literal})*);`);
	const fn = new RegExp(`export type ${type} = (\\([^\\n]*\\) => [^\\n;]+);`);
	for (const source of contracts) {
		const union = re.exec(source)?.[1];
		if (union) {
			return union.replace(/\s*\|\s*/g, ' | ');
		}
		const signature = fn.exec(source)?.[1];
		if (signature) {
			return signature;
		}
	}
	return type;
};

/** The platform a contract type is tagged with (`@platform web` in its JSDoc): its members exist there only. */
export const platformOf = (source: string, type: string) => {
	const before = source.slice(0, new RegExp(`export type ${type}\\b`).exec(source)?.index ?? 0);
	const tag = /@platform (web|native)\b/.exec(before.slice(before.lastIndexOf('/**')))?.[1];
	// SAFETY: the regex only matches `web` or `native`.
	return tag as 'web' | 'native' | undefined;
};

/** Members declared in the contract; the DOM props it inherits become one row. */
export const readTypes = async (component: string, types: { type: string; part?: string | undefined }[]) => {
	const rows: Row[] = [];
	for (const { type, part } of types) {
		const path = contractOf(component, type);
		const source = readFileSync(path, 'utf8');
		const own = new Set<string>();
		const [doc] = await generator.generateDocumentation({ path }, type, {
			transform(entry, _t, symbol) {
				const inside = symbol.declarations.some(
					(d) => !(d.resolve(this.program)?.getSourceFile().fileName ?? '').includes('/node_modules/'),
				);
				if (inside) {
					own.add(entry.name);
				}
			},
		});
		if (!doc) {
			throw new Error(`No ${type} in ${path}`);
		}
		const only = platformOf(source, type);
		const at = (name: string) => (part ? `${part}.${name}` : name);
		const anchor = (name: string) => (part ? `o-${part}-${name}` : `o-${name}`);
		const add = (row: Row) => {
			if (part) {
				row.part = part;
			}
			rows.push(only ? { ...row, [only]: true } : row);
		};
		// A part with a second type (its platform-only members) is listed once.
		if (part && !rows.some((r) => r.type === 'part' && r.key === part)) {
			add({
				id: `o-${part}`,
				key: part,
				name: part,
				label: part,
				type: 'part',
				required: false,
				text: (doc.description ?? '').trim(),
			});
		}
		for (const e of doc.entries.filter((x) => own.has(x.name))) {
			add({
				id: anchor(e.name),
				key: at(e.name),
				name: e.name,
				label: part ? `${e.name} (${part})` : e.name,
				type:
					expand(e.type.replace(/ \| undefined$/, ''))
						.replace(/^\((.*)\)$/, '$1')
						.replace(/"([^"]*)"/g, "'$1'")
						.replace(/ReactElement<unknown, [^>]*<any>>/g, 'ReactElement') + (part ? `, on ${part}` : ''),
				required: e.required,
				default: e.tags.find((t) => t.name === 'default')?.text.trim(),
				text: e.description.trim(),
			});
		}
		if (doc.entries.some((x) => !own.has(x.name))) {
			const [, generic = 'ComponentProps', element = 'DOM'] = elementOf(source, type) ?? [];
			add({
				id: anchor('rest'),
				key: at('…' + element),
				name: `…${element}`,
				label: `…${element}${part ? ` (${part})` : ''}`,
				type: `${generic}<'${element}'>${part ? `, on ${part}` : ''}`,
				required: false,
				text: `Every other prop of ${/^[aeiou]/.test(element) ? 'an' : 'a'} \`<${element}>\` passes through to it.`,
				web: true,
			});
		}
	}
	// One option that exists on both platforms with its own type has two rows: each gets its own anchor.
	const taken = new Set(rows.map((r) => r.id).filter((id, i, all) => all.indexOf(id) !== i));
	return rows.map((r) => {
		const on = r.web ? 'web' : 'native';
		if (!taken.has(r.id)) {
			return r;
		}
		const label = r.label.endsWith(')') ? r.label.replace(/\)$/, `, ${on})`) : `${r.label} (${on})`;
		return { ...r, id: `${r.id}-${on}`, label };
	});
};
