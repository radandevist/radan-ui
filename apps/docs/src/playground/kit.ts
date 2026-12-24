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
export type Extra = {
	/** The option's name, as the contract rows print it (`render`). */
	name: string;
	/** The compound part it belongs to (`Tabs.Tab`), if any. */
	part?: string;
	type: string;
	text: string;
	platform: 'web' | 'native';
};

export type Playground = {
	/** Options that have a control, in the order shown under « Options ». The others go under « More options », in contract order. */
	controls: Record<string, Control>;
	/** Options that print the values of another option's control (the skeleton's `size` reads the button's), so the list lives once. */
	sameAs?: Record<string, string>;
	/** Options that only exist on the web: hidden in native mode. */
	webOnly?: string[];
	/** Options that only exist on native: hidden in web mode. */
	nativeOnly?: string[];
	/** Rows the contract cannot hold, for the members of one platform that matter (`Tabs.Tab.render`): shown after the last row of their part. */
	extra?: Extra[];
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

export const starts = (p: Playground): Values =>
	Object.fromEntries(Object.entries(p.controls).map(([k, c]) => [k, c.start]));

/** One prop per line once the opening tag gets long, as a formatter does. */
export const tidy = (code: string) =>
	code.replace(/^<(\w+)( .+)>$/m, (line, tag: string, rest: string) =>
		line.length < 50 ? line : `<${tag}${rest.replace(/ (?=[\w-]+(?:=| |$))/g, '\n  ')}\n>`,
	);
