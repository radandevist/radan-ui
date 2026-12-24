import webOnly from '@/generated/web-only.json';
import { playgrounds } from '@/playground';
import { controlOf, type Playground, starts, tidy } from '@/playground/kit';

import { componentName, groups, isWritten, slugOf, start } from './catalogue';
import { installCommand } from './install';
import { attrsFor, type Option, optionsOf, split, typeOf } from './options';
import { radii, shadows, statuses, statusParts, swatches } from './theme-names';

const base = import.meta.env.BASE_URL.replace(/\/$/, '');
const cell = (s: string) => s.replace(/\|/g, '\\|').replace(/\n/g, ' ');

const platformOf = (o: Option, config: Playground) => {
	if (o.native) {
		return '**Native only.** ';
	}
	return o.web || config.webOnly?.includes(o.key) ? '**Web only.** ' : '';
};

/** The example and the options of a component, as Markdown. */
const playground = (of: string) => {
	const config = playgrounds[of];
	if (!config) {
		throw new Error(`No playground for "${of}"`);
	}
	const options = optionsOf(of);
	const { live, rest } = split(options, config.controls);
	const rows = [...live, ...rest].map(
		(o) =>
			`| \`${o.name}\` | \`${cell(typeOf(o, controlOf(config, o.key)))}\` | ${o.default ? `\`${cell(o.default)}\`` : ''} | ${o.required ? '**Required.** ' : ''}${platformOf(o, config)}${cell(o.text)} |`,
	);
	const only =
		Object.entries<{ reason: string; issue?: string }>(webOnly).find(([k]) => k === of)?.[1] ??
		(config.noNative ? { reason: config.noNative } : undefined);
	return [
		...(only
			? [
					`> **Web only.** ${componentName(of)} has no native version. ${only.reason}.${only.issue ? ` ${only.issue}` : ''}`,
				]
			: []),
		'## Example',
		`\`\`\`tsx\n${tidy(config.code(starts(config), attrsFor(options, config.controls, starts(config))))}\n\`\`\``,
		'## Options',
		`| Option | Type | Default | Explanation |\n| --- | --- | --- | --- |\n${rows.join('\n')}`,
	].join('\n\n');
};

const home = () =>
	[
		'27 components, one theme, the same import on both sides.',
		`\`\`\`sh\n${installCommand(false)}\n\`\`\``,
		'## Start',
		start
			.filter((p) => p.name !== 'Overview')
			.map((p) => `- ${p.slug === undefined ? p.name : `[${p.name}](${base}/${p.slug}.md)`}`)
			.join('\n'),
		'## Components',
		groups
			.map(
				(g) =>
					`- ${g.title}: ${g.items.map((n) => (isWritten(slugOf(n)) ? `[${n}](${base}/components/${slugOf(n)}.md)` : n)).join(', ')}`,
			)
			.join('\n'),
	].join('\n\n');

const names = (list: readonly string[]) => list.map((n) => `\`--radan-ui-${n}\``).join(', ');
const theme = {
	swatches: (of: string) => `Variables: ${names(Object.entries(swatches).find(([key]) => key === of)?.[1] ?? [])}.`,
	status: () =>
		`Tones: ${statuses.join(', ')}. Each has ${statusParts.map((p) => `\`status-<tone>-${p}\``).join(', ')}.`,
	radius: () => radii.map((r) => `- \`${r.utility}\` reads \`--radan-ui-${r.token}\``).join('\n'),
	shadow: () => shadows.map((s) => `- \`${s.utility}\` reads \`--radan-ui-${s.token}\``).join('\n'),
	type: () => '- Geist: weights 400, 500 and 600.\n- Geist Mono: weights 400 and 500.',
};

/** A link to a page of the site, as the Markdown twin of the page: `/theme` -> `/radan-ui/theme.md`. */
const twin = (_: string, path: string, ext = '', hash = '') =>
	`](${base}${path === '/' ? '/index' : path}${ext || '.md'}${hash})`;

/** Turns the tags of the site into plain Markdown, so no JSX is left for an agent to read. */
export const toMarkdown = (text: string) =>
	text
		.replace(/ \[#[\w-]+\]$/gm, '')
		.replace(/^(```\w+) title="[^"]*"$/gm, '$1')
		.replace(/<Home \/>/g, home)
		.replace(/<Swatches of="(\w+)" \/>/g, (_, of: string) => theme.swatches(of))
		.replace(/<StatusSwatches \/>/g, theme.status)
		.replace(/<RadiusSamples \/>/g, theme.radius)
		.replace(/<ShadowSamples \/>/g, theme.shadow)
		.replace(/<TypeSamples \/>/g, theme.type)
		.replace(/\]\((\/[^)#.]*)(\.md|\.txt)?(#[^)]*)?\)/g, twin)
		.replace(/<Playground of="([\w-]+)" \/>/g, (_, of: string) => playground(of))
		.replace(
			/<Notice level="(\w+)" title="([^"]*)">\n?([\s\S]*?)\n?<\/Notice>/g,
			(_, level: string, title: string, body: string) =>
				`> **${level[0]!.toUpperCase()}${level.slice(1)}: ${title}.** ${body.trim().replace(/\n/g, '\n> ')}`,
		)
		.replace(
			/<Platform (web|native)>\n?([\s\S]*?)\n?<\/Platform>/g,
			(_, p: string, body: string) => `**${p === 'web' ? 'On the web' : 'On native'}**\n\n${body.trim()}`,
		);
