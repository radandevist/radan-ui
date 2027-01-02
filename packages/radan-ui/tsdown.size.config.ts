import { defineConfig } from 'tsdown';

import { base, web } from './tsdown.config.ts';

// The same web build as `tsdown.config.ts`, without comments (only the bundler's short `// src/…` lines stay) and without
// types. Only `size-limit` reads it: a component keeps its useful comments, and the limit counts the code that ships.
const size = { dts: false, outDir: 'dist-size' };

export default defineConfig([
	{ ...base, ...size, entry: ['src/index.ts'], outputOptions: { comments: false } },
	{ ...web, ...size, outputOptions: { ...web.outputOptions, comments: false } },
]);
