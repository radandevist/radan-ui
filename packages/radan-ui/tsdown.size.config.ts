import { defineConfig } from 'tsdown';

import { entries } from './scripts/components.ts';

// The same web build as `tsdown.config.ts`, with every comment stripped and no types: only `size-limit` reads it, so a
// component keeps its useful comments and the limit still counts the code that ships.
const base = { format: 'esm', dts: false, clean: false, fixedExtension: false, outDir: 'dist-size' } as const;

export default defineConfig([
	{ entry: ['src/index.ts'], ...base, outputOptions: { comments: false } },
	{
		entry: entries('web'),
		...base,
		outputOptions: { comments: false, chunkFileNames: 'web/_chunks/[name]-[hash].js' },
	},
]);
