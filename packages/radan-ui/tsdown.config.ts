import { defineConfig } from 'tsdown';

import { entries } from './scripts/components.ts';
import lintPlugin from './tsdown.lint.config.ts';

export const base = { format: 'esm', dts: true, clean: false, fixedExtension: false } as const;

/** The web build, shared with `tsdown.size.config.ts`, which measures this very build without its comments. */
export const web = {
	entry: entries('web'),
	...base,
	outputOptions: { chunkFileNames: 'web/_chunks/[name]-[hash].js' },
};

export default defineConfig([
	{ entry: ['src/index.ts', 'src/cli.ts'], ...base },
	// `./qa` (spec §9): Node-only, Playwright types only; an explicit export, not the web/native `./*` pattern.
	{ entry: { qa: 'src/qa/index.ts' }, ...base, platform: 'node' },
	// One build per platform (cross-platform spec, decision 7): `./button` resolves to dist/web or dist/native through the
	// `./*` pattern in package.json. Every src/components/<name>/ is picked up here; nothing to register.
	// A component imported by another (Collapse in Disclosure, Bone in every skeleton) is split into a shared chunk: it is
	// kept in its platform's folder, so an app's `@source` on dist/web or dist/native still reads its classes.
	web,
	{ entry: entries('native'), ...base, outputOptions: { chunkFileNames: 'native/_chunks/[name]-[hash].js' } },
	lintPlugin,
]);
