import data from '@/generated/options.json';
import type { Control, Value, Values } from '@/playground/kit';

export type Option = { name: string; type: string; required: boolean; default?: string; text: string };

/** The options of a component, read from its contract at build time (scripts/options.ts). */
export const optionsOf = (name: string): Option[] => Object.entries(data).find(([key]) => key === name)?.[1] ?? [];

/** A pick control lists its values, which reads better than the name of a type alias. */
export const typeOf = (o: Option, c?: Control) =>
	c?.kind === 'pick' ? c.values.map((v) => `'${v}'`).join(' | ') : o.type;

/** Prints the options whose value is not the library default, as JSX props. */
const prop = (name: string, value: Value, c?: Control) => {
	if (c?.kind === 'bool') {
		return ` ${name}`;
	}
	return c?.kind === 'num' ? ` ${name}={${value}}` : ` ${name}="${value}"`;
};
export const attrsFor = (options: Option[], controls: Record<string, Control>, v: Values) => (names: string[]) =>
	names
		.map((n) => ({ n, x: v[n], d: options.find((o) => o.name === n)?.default?.replace(/'/g, '') }))
		.filter(({ x, d }) => x !== '' && x !== undefined && String(x) !== d)
		.map(({ n, x }) => prop(n, x!, controls[n]))
		.join('');

/** Controls first, in the order of the playground, then the other options in contract order. */
export const split = (options: Option[], controls: Record<string, Control>) => ({
	live: Object.keys(controls)
		.map((n) => options.find((o) => o.name === n))
		.filter((o) => o !== undefined),
	rest: options.filter((o) => !(o.name in controls)),
});
