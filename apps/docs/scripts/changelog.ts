// Turns packages/radan-ui/CHANGELOG.md into the MDX of « What is new »: no hand copy, the page follows the changelog.
import { readFileSync } from 'node:fs';

const source = new URL('../../../packages/radan-ui/CHANGELOG.md', import.meta.url);

/** MDX reads `{` and `<` as code: escape them in the prose, leave code spans and fenced code alone. */
const safe = (text: string) => {
	let fenced = false;
	return text
		.split('\n')
		.map((line) => {
			if (line.trimStart().startsWith('```')) {
				fenced = !fenced;
				return line;
			}
			if (fenced) {
				return line;
			}
			return line
				.split(/(`[^`]*`)/)
				.map((part, i) => (i % 2 ? part : part.replace(/[{}<]/g, (c) => (c === '<' ? '&lt;' : `\\${c}`))))
				.join('');
		})
		.join('\n');
};

export const changelogMdx = () => {
	// The first line is the package title; every version below is `## 0.27.0`, newest first.
	const body = readFileSync(source, 'utf8').replace(/^# .*\n+/, '');
	return `---
title: What is new
description: What changed in each version, and what to update.
---

The newest version comes first. This page is written from the changelog of the package.

${safe(body).trim()}
`;
};
