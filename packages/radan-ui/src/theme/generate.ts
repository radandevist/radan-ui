import { DEFAULT_PREFIX } from '../index';
import { component, palette, semantic, tailwindColors, type TokenValue } from './tokens';

const PREFIX = /^[a-z][a-z0-9-]*$/;

const value = (v: TokenValue, p: string) => {
	// oxlint-disable-next-line anti-slop/no-runtime-typeof -- TokenValue is string | object by design
	if (typeof v === 'string') {
		return v.replaceAll('{p}', p);
	}
	return 'palette' in v ? `var(--${p}-${v.palette})` : `var(--${p}-${v.semantic})`;
};

const block = (selector: string, entries: [string, TokenValue][], p: string, extra: string[] = []) =>
	[`${selector} {`, ...extra, ...entries.map(([k, v]) => `\t--${p}-${k}: ${value(v, p)};`), '}'].join('\n');

/**
 * The theme as a Tailwind v4 CSS file: the palette and light/component tokens on `:root`, the dark ones on `.dark`,
 * and `@theme inline` mapping Tailwind's names (`bg-primary`, `rounded-card`…) to the prefixed variables.
 * `native: true` also emits `@media (prefers-color-scheme: dark) { :root { … } }` so NativeWind follows the system
 * theme. It is a separate output because on the web that block would turn every light-only app dark under a dark OS.
 * Never emit `:root.dark`: react-native-css rejects it.
 */
export const generateThemeCss = ({
	prefix = DEFAULT_PREFIX,
	native = false,
}: { prefix?: string; native?: boolean } = {}) => {
	if (!PREFIX.test(prefix)) {
		throw new Error(`invalid prefix "${prefix}": expected ${PREFIX.source}`);
	}
	const p = prefix;
	const radius = (n: number) => `calc(var(--${p}-radius) * ${n})`;
	const theme = [
		'@theme inline {',
		...tailwindColors.map((c) => `\t--color-${c}: var(--${p}-${c});`),
		`\t--radius-sm: ${radius(0.6)};`,
		`\t--radius-md: ${radius(0.8)};`,
		`\t--radius-lg: var(--${p}-radius);`,
		`\t--radius-xl: ${radius(1.4)};`,
		`\t--radius-2xl: ${radius(1.8)};`,
		`\t--radius-3xl: ${radius(2.2)};`,
		`\t--radius-4xl: ${radius(2.6)};`,
		`\t--radius-card: var(--${p}-card-radius);`,
		`\t--radius-card-body: var(--${p}-card-body-radius);`,
		`\t--radius-control: var(--${p}-control-radius);`,
		`\t--radius-input: var(--${p}-input-radius);`,
		`\t--radius-popover: var(--${p}-popover-radius);`,
		`\t--radius-toast: var(--${p}-toast-radius);`,
		`\t--shadow-raised-control: var(--${p}-effect-raised-control);`,
		`\t--shadow-primary-raised: var(--${p}-effect-primary-raised);`,
		`\t--shadow-popover: var(--${p}-effect-popover);`,
		'}',
	].join('\n');
	// Native: Tailwind writes `bg-x/10` as `color-mix(in oklab, X 10%, transparent)`. react-native-css keeps the missing
	// second weight as `undefined`, which Metro's JSON hand-off turns into `null`, and its runtime colorMix then gives up
	// (no colour at all: blank skeletons, no scrim). The alpha classes are re-emitted with both weights spelled out, for
	// each modifier form: `/10` and `/12.5` (number), `/[0.35]` (arbitrary number), `/[35%]` (arbitrary percentage). Tailwind
	// keeps the last declaration that resolves. Not covered (docs/rules/mobile-native.md): `/(--var)`, `bg-current/*`,
	// `divide-*` (no child selectors on native), `border-s/e-*`.
	const weights = [
		['calc(--modifier(number) * 1%)', 'calc(100% - --modifier(number) * 1%)'],
		['calc(--modifier([number]) * 100%)', 'calc(100% - --modifier([number]) * 100%)'],
		['--modifier([percentage])', 'calc(100% - --modifier([percentage]))'],
	];
	const alphaRoots: [string, string[]][] = [
		['bg', ['background-color']],
		['text', ['color']],
		['border', ['border-color']],
		['border-x', ['border-left-color', 'border-right-color']],
		['border-y', ['border-top-color', 'border-bottom-color']],
		['border-t', ['border-top-color']],
		['border-r', ['border-right-color']],
		['border-b', ['border-bottom-color']],
		['border-l', ['border-left-color']],
		['outline', ['outline-color']],
		['fill', ['fill']],
		['stroke', ['stroke']],
		['shadow', ['--tw-shadow-color']],
		['ring', ['--tw-ring-color']],
		['inset-ring', ['--tw-inset-ring-color']],
		['inset-shadow', ['--tw-inset-shadow-color']],
		['ring-offset', ['--tw-ring-offset-color']],
	];
	const alpha = alphaRoots.map(([root, properties]) => {
		const lines = properties.flatMap((property) =>
			weights.map(
				([own, rest]) => `\t${property}: color-mix(in oklab, --value(--color-*, [color]) ${own}, transparent ${rest});`,
			),
		);
		return [`@utility ${root}-* {`, ...lines, '}'].join('\n');
	});
	return [
		`/* Generated theme — prefix "${p}". Override any variable after this import. */`,
		block(':root', [...Object.entries(palette), ...Object.entries(semantic.light), ...Object.entries(component)], p, [
			'\tcolor-scheme: light;',
		]),
		block('.dark', Object.entries(semantic.dark), p, ['\tcolor-scheme: dark;']),
		...(native
			? [
					`@media (prefers-color-scheme: dark) {\n${block(':root', Object.entries(semantic.dark), p).replace(/^/gm, '\t')}\n}`,
				]
			: []),
		theme,
		...(native ? alpha : []),
		'',
	].join('\n\n');
};
