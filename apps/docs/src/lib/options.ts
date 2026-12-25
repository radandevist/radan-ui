import data from '@/generated/options.json';
import { playgrounds } from '@/playground';
import { type Control, type Playground, quote, type Value, type Values } from '@/playground/kit';

/** One row of an options list: an option of the component, a compound part (`type` is `part`) or an option of a part. */
export type Option = {
	id: string;
	key: string;
	name: string;
	label: string;
	type: string;
	required: boolean;
	default?: string;
	text: string;
	part?: string;
	web?: boolean;
	native?: boolean;
};

/** The options of a component: its contracts', read at build time (scripts/options.ts). A playground that names an option the contracts lack is a typo: the build fails. */
export const optionsOf = (name: string): Option[] => {
	const rows = Object.entries<Option[]>(data).find(([key]) => key === name)?.[1] ?? [];
	const config = playgrounds[name];
	const named = [
		...Object.keys(config?.controls ?? {}),
		...Object.entries(config?.sameAs ?? {}).flat(),
		...(config?.webOnly ?? []),
	];
	const unknown = named.filter((k) => !rows.some((o) => o.key === k));
	if (unknown.length > 0) {
		throw new Error(`The ${name} playground names options the contracts do not have: ${unknown.join(', ')}`);
	}
	return rows;
};

/** Is the option shown on this platform? */
export const shownOn = (o: Option, config: Playground, platform: 'web' | 'native') =>
	platform === 'native' ? !(o.web || config.webOnly?.includes(o.key)) : !o.native;

/** The contract's type. A pick control only sorts a union (small to large): when it offers other values, the type stays as written. */
export const typeOf = (o: Option, c?: Control) => {
	const [union = '', part] = o.type.split(', on ');
	const members = union.split(' | ');
	const values = c?.kind === 'pick' ? c.values.map((v) => (/^\d+$/.test(v) ? v : `'${v}'`)) : [];
	const same = values.length === members.length && values.every((v) => members.includes(v));
	return same ? values.join(' | ') + (part ? `, on ${part}` : '') : o.type;
};

/** Prints the options whose value is not the library default, as JSX props. A switch that is off prints nothing. */
const prop = (o: Option, x: Value | undefined, c?: Control) => {
	const d = o.default?.replace(/'/g, '');
	if (x === undefined || x === '' || String(x) === d) {
		return '';
	}
	if (c?.kind === 'bool') {
		if (x) {
			return ` ${o.name}`;
		}
		return d === 'true' ? ` ${o.name}={false}` : '';
	}
	return c?.kind === 'num' ? ` ${o.name}={${x}}` : ` ${o.name}=${quote(String(x))}`;
};
export const attrsFor = (options: Option[], controls: Record<string, Control>, v: Values) => (keys: string[]) =>
	keys
		.map((k) => options.find((o) => o.key === k))
		.map((o) => (o ? prop(o, v[o.key], controls[o.key]) : ''))
		.join('');

/** Controls first, in the order of the playground (a part with a control brings its own rows along), then the other options in contract order. */
export const split = (options: Option[], controls: Record<string, Control>) => {
	const live = Object.keys(controls).flatMap((k) => {
		const o = options.find((x) => x.key === k);
		const own = o?.type === 'part' ? options.filter((x) => x.part === k && x !== o && !(x.key in controls)) : [];
		return o ? [o, ...own] : [];
	});
	return { live, rest: options.filter((o) => !live.includes(o)) };
};
