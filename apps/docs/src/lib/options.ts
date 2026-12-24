import data from '@/generated/options.json';
import type { Control, Value, Values } from '@/playground/kit';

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
};

/** The options of a component, read from its contract at build time (scripts/options.ts). */
export const optionsOf = (name: string): Option[] =>
	Object.entries<Option[]>(data).find(([key]) => key === name)?.[1] ?? [];

/** A pick control lists its values, which reads better than the name of a type alias. */
export const typeOf = (o: Option, c?: Control) =>
	c?.kind === 'pick' ? c.values.map((v) => `'${v}'`).join(' | ') + (o.part ? `, on ${o.part}` : '') : o.type;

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
	return c?.kind === 'num' ? ` ${o.name}={${x}}` : ` ${o.name}="${x}"`;
};
export const attrsFor = (options: Option[], controls: Record<string, Control>, v: Values) => (keys: string[]) =>
	keys
		.map((k) => options.find((o) => o.key === k))
		.map((o) => (o ? prop(o, v[o.key], controls[o.key]) : ''))
		.join('');

/** Controls first, in the order of the playground, then the other options in contract order. */
export const split = (options: Option[], controls: Record<string, Control>) => ({
	live: Object.keys(controls)
		.map((k) => options.find((o) => o.key === k))
		.filter((o) => o !== undefined),
	rest: options.filter((o) => !(o.key in controls)),
});
