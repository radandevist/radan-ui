import { playgrounds } from '@/playground';
import { starts, tidy } from '@/playground/kit';

import { groups, isWritten, slugOf, start } from './catalogue';
import { installCommand } from './install';
import { attrsFor, optionsOf, split, typeOf } from './options';

const base = import.meta.env.BASE_URL.replace(/\/$/, '');
const cell = (s: string) => s.replace(/\|/g, '\\|').replace(/\n/g, ' ');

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
			`| \`${o.name}\` | \`${cell(typeOf(o, config.controls[o.name]))}\` | ${o.default ? `\`${cell(o.default)}\`` : ''} | ${o.required ? '**Required.** ' : ''}${cell(o.text)} |`,
	);
	return [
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

/** Turns the tags of the site into plain Markdown, so no JSX is left for an agent to read. */
export const toMarkdown = (text: string) =>
	text
		.replace(/ \[#[\w-]+\]$/gm, '')
		.replace(/^(```\w+) title="[^"]*"$/gm, '$1')
		.replace(/<Home \/>/g, home)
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
