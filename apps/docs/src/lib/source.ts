import { llms, loader } from 'fumadocs-core/source';
import { defineDocs } from 'fumadocs-mdx/macro';

const docs = defineDocs({ dir: 'content/docs' });

export const docsClient = docs.client();
export const source = loader(docs.toFumadocsSource(), { baseUrl: '/' });

// `.md` and `llms-full.txt` show every page as plain Markdown: `markdown.ts` turns the site's tags into Markdown.
export const docsLlms = llms(source, {
	renderUrl: (node) => import.meta.env.BASE_URL.replace(/\/$/, '') + node.url,
	renderPage: async (page) =>
		`# ${page.data.title} (${import.meta.env.BASE_URL.replace(/\/$/, '')}${page.url})\n\n${page.data.description ?? ''}\n\n${await (await import('./markdown')).toMarkdown(await page.data.getText('processed'))}`,
});
