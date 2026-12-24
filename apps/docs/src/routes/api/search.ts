import { optionsOf } from '@/lib/options';
import { source } from '@/lib/source';
import { createFileRoute } from '@tanstack/react-router';
import { createFromSource } from 'fumadocs-core/search/server';

// Pages and their headings, plus every option of a component page: `loading` finds Button, and lands on it.
const server = createFromSource(source, {
	language: 'english',
	buildIndex: async (page) => {
		const data = await page.data.structuredData();
		const options = optionsOf(page.path.replace(/^components\/(.*)\.mdx?$/, '$1'));
		return {
			id: page.url,
			title: page.data.title,
			description: page.data.description,
			url: page.url,
			structuredData: {
				headings: [...data.headings, ...options.map((o) => ({ id: `o-${o.name}`, content: o.name }))],
				contents: [...data.contents, ...options.map((o) => ({ heading: `o-${o.name}`, content: o.text }))],
			},
		};
	},
});

export const Route = createFileRoute('/api/search')({
	server: { handlers: { GET: () => server.staticGET() } },
});
