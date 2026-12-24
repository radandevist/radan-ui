import { NotFound } from '@/components/not-found';
import { createFileRoute } from '@tanstack/react-router';

// Prerendered, then copied to 404.html by the build: the page GitHub Pages serves for an unknown address.
// The root renders the same content for unknown addresses (inside the same Suspense), so hydrating it fixes nothing.
export const Route = createFileRoute('/404')({
	component: NotFound,
	head: () => ({ meta: [{ name: 'robots', content: 'noindex' }] }),
});
