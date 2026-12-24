import { llms, loader } from 'fumadocs-core/source';
import { defineDocs } from 'fumadocs-mdx/macro';

import { leads } from './catalogue';

const docs = defineDocs({ dir: 'content/docs' });

export const docsClient = docs.client();
export const source = loader(docs.toFumadocsSource(), { baseUrl: '/' });

/** The lead, or both leads when the page says one thing per platform. */
const lead = (url: string, description = '') => {
	const both = leads.get(url.slice(1));
	return both ? `On the web: ${both.web}\n\nOn native: ${both.native}` : description;
};

// `.md` and `llms-full.txt` show every page as plain Markdown: `markdown.ts` turns the site's tags into Markdown.
export const docsLlms = llms(source, {
	renderUrl: (node) => import.meta.env.BASE_URL.replace(/\/$/, '') + node.url,
	renderPage: async (page) =>
		`# ${page.data.title} (${import.meta.env.BASE_URL.replace(/\/$/, '')}${page.url})\n\n${lead(page.url, page.data.description)}\n\n${await (await import('./markdown')).toMarkdown(await page.data.getText('processed'))}`,
});
