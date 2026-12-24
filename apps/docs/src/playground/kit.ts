import type { ReactNode } from 'react';

export type Value = string | number | boolean;
export type Values = Record<string, Value>;
/** A control and the value it starts with. */
export type Control = { start: Value } & (
	| { kind: 'pick'; values: string[] }
	| { kind: 'bool' }
	| { kind: 'num'; min: number; max: number }
	| { kind: 'text' }
);

/** One file per component in this folder: which options get a control, how to show the example and how to print it. */
export type Playground = {
	/** Options that have a control, in the order shown under « Options ». The others go under « More options », in contract order. */
	controls: Record<string, Control>;
	/** A choice that is not an option of the component (which screen to show): a select above the example, and its value in the values under `key`. */
	picker?: { key: string; label: string; start: string; values: string[] };
	/** Options that print the values of another option's control (the skeleton's `size` reads the button's), so the list lives once. */
	sameAs?: Record<string, string>;
	/** Contract options the native component does not take (`name`): hidden in native mode. The members of one platform have their own contract type, tagged `@platform`. */
	webOnly?: string[];
	/** Controls that do something only for some values (`tone` on one screen): the others are hidden while it does nothing. */
	onlyWhen?: Record<string, (v: Values) => boolean>;
	/** For something that exists on the web only and is not a component of the package (the router adapter): why, in native mode and in the Markdown. */
	noNative?: string;
	/** Brings the values back to what makes sense (a `max` below the `min`), before the example and the code read them. */
	normalize?: (v: Values) => Values;
	view: (v: Values) => ReactNode;
	/** `attrs(names)` prints the options of the list whose value is not the library default, as JSX props. */
	code: (v: Values, attrs: (names: string[]) => string) => string;
};
export const definePlayground = (p: Playground) => p;

export const pick = (start: string, ...values: string[]): Control => ({ kind: 'pick', start, values });
export const bool = (start = false): Control => ({ kind: 'bool', start });
export const num = (start: number, min: number, max: number): Control => ({ kind: 'num', start, min, max });
export const text = (start: string): Control => ({ kind: 'text', start });

/** The value of a pick control as one of the allowed words: the first one if the value is something else. */
export const oneOf = <T extends string>(list: readonly T[], value: Value | undefined): T =>
	list.find((x) => x === value) ?? list[0]!;

/** The control that tells an option's values: its own, or the one it is `sameAs`. */
export const controlOf = (p: Playground, key: string) => p.controls[key] ?? p.controls[p.sameAs?.[key] ?? ''];

export const starts = (p: Playground): Values => {
	const values = Object.fromEntries(Object.entries(p.controls).map(([k, c]) => [k, c.start]));
	return p.picker ? { [p.picker.key]: p.picker.start, ...values } : values;
};

/** One prop per line once the opening tag gets long, as a formatter does. A space inside a quoted string or braces stays. */
export const tidy = (code: string) =>
	code.replace(/^<(\w+)( .+)>$/m, (line, tag: string, rest: string) => {
		const selfClosing = rest.endsWith(' /');
		const body = selfClosing ? rest.slice(0, -2) : rest;
		const props = body.match(/[\w-]+(?:=(?:"[^"]*"|'[^']*'|\{[^}]*\}))?/g) ?? [];
		// Not every character was a prop (a nested brace): keep the line as written.
		if (line.length < 50 || props.join(' ') !== body.trim()) {
			return line;
		}
		return `<${tag}\n  ${props.join('\n  ')}\n${selfClosing ? '/>' : '>'}`;
	});

/** A string as a JSX attribute value: quotes, or a string in braces when it holds a quote. */
export const quote = (text: string) => (text.includes('"') ? `{${JSON.stringify(text)}}` : `"${text}"`);

/** Text that goes between tags in the printed code: a string when it holds a brace or a bracket, so the code still compiles. */
export const jsx = (text: Value | undefined) =>
	/[<>{}]/.test(String(text)) ? `{${JSON.stringify(String(text))}}` : String(text);
