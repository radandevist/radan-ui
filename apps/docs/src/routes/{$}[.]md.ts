import { serve } from '@/lib/serve';
import { createFileRoute } from '@tanstack/react-router';

// `<page>.md` for every page, `/index.md` for the overview. The pathname comes with the base: llms wants it without.
export const Route = createFileRoute('/{$}.md')({
	server: {
		handlers: {
			GET: serve,
		},
	},
});
