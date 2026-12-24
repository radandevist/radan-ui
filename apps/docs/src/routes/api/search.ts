import { leads } from '@/lib/catalogue';
import { optionsOf } from '@/lib/options';
import { source } from '@/lib/source';
import { createFileRoute } from '@tanstack/react-router';
import { createFromSource } from 'fumadocs-core/search/server';

// Pages and their headings, plus every option of a component page: `loading` finds Button, and lands on it.
// The text of a page that is only a site tag (`<Playground of="button" />`) says nothing: keep it out.
const isTag = (content: string) => /^<[A-Z]\w*[ />]/.test(content.trim());

const server = createFromSource(source, {
	language: 'english',
	buildIndex: async (page) => {
		const data = await page.data.structuredData();
		const both = leads.get(page.url.slice(1));
		const options = optionsOf(page.path.replace(/^components\/(.*)\.mdx?$/, '$1'));
		return {
			id: page.url,
			title: page.data.title,
			description: page.data.description,
			url: page.url,
			structuredData: {
				headings: [...data.headings, ...options.map((o) => ({ id: o.id, content: o.label }))],
				contents: [
					...data.contents.filter((c) => !isTag(c.content) && c.content !== both?.web),
					// Both leads, each its own record: `hits.ts` shows the one of the platform.
					...(both ? [both.web, both.native].map((content) => ({ heading: undefined, content })) : []),
					...options.filter((o) => o.text).map((o) => ({ heading: o.id, content: o.text })),
				],
			},
		};
	},
});

export const Route = createFileRoute('/api/search')({
	server: { handlers: { GET: () => server.staticGET() } },
});
