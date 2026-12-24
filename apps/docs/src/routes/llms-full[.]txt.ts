import { serve } from '@/lib/serve';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/llms-full.txt')({
	server: {
		handlers: {
			GET: serve,
		},
	},
});
