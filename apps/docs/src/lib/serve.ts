import { docsLlms } from './source';

/** Serves `<page>.md`, `llms.txt` and `llms-full.txt`. The request path comes with the base (`/radan-ui`): llms wants it without. */
export const serve = async ({ request }: { request: Request }) =>
	(await docsLlms.serve(new URL(request.url).pathname.replace(import.meta.env.BASE_URL.replace(/\/$/, ''), ''))) ??
	new Response(null, { status: 404 });
