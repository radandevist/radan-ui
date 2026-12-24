import tailwindcss from '@tailwindcss/vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import react from '@vitejs/plugin-react';
import { fumadocsMdx } from 'fumadocs-mdx/vite';
import { nitro } from 'nitro/vite';
import { defineConfig, runnerImport } from 'vite';

// ```css title="app.css": the title goes on the code element, the code block reads it from there.
type Node = { type?: string; meta?: string; data?: unknown; children?: Node[] };
const codeTitle = () => (tree: Node) => {
	const visit = (node: Node) => {
		const title = node.type === 'code' ? /title="([^"]*)"/.exec(node.meta ?? '')?.[1] : undefined;
		if (title !== undefined) {
			node.data = { hProperties: { title } };
		}
		for (const child of node.children ?? []) {
			visit(child);
		}
	};
	visit(tree);
};
const mdx = () =>
	fumadocsMdx({ globalOptions: { mdxOptions: { rehypeCodeOptions: false, remarkPlugins: [codeTitle] } } });

// Nitro prerenders the `.md` and `llms` files too: ask the source which ones exist.
const { docsLlms } = (
	await runnerImport<typeof import('./src/lib/source')>('./src/lib/source.ts', {
		plugins: [mdx()],
		resolve: { tsconfigPaths: true },
	})
).module;
const files = await docsLlms.files();

export default defineConfig({
	// GitHub Pages serves the repository under /radan-ui/.
	base: '/radan-ui/',
	server: { port: 3000 },
	plugins: [
		// @tanstack/start-static-server-functions fetches its cache from the root of the domain, never from `base`.
		{
			name: 'static-cache-base',
			enforce: 'pre',
			transform: (code, id) => {
				if (!id.includes('start-static-server-functions') || !id.includes('staticFunctionMiddleware')) {
					return undefined;
				}
				const patched = code.replace('fetch(url', 'fetch(import.meta.env.BASE_URL + url.slice(1)');
				if (patched === code) {
					throw new Error('static-cache-base: `fetch(url` is gone from staticFunctionMiddleware, update the patch');
				}
				return patched;
			},
		},
		mdx(),
		tailwindcss(),
		tanstackStart({
			spa: { enabled: true, prerender: { enabled: true, crawlLinks: true } },
			// A link of the site starts with the base. `<a href="/x">` in the Markdown of a changelog entry is code, not a page.
			prerender: { filter: (page) => !page.fromCrawl || page.path.startsWith('/radan-ui/') },
			pages: [{ path: '/' }, { path: '/404' }, { path: '/api/search' }],
		}),
		react(),
		nitro({ baseURL: '/radan-ui/', prerender: { routes: files, failOnError: true } }),
	],
	resolve: { tsconfigPaths: true, alias: { tslib: 'tslib/tslib.es6.js' } },
});
