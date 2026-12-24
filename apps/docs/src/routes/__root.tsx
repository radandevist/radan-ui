import { NotFound } from '@/components/not-found';
import { Shell } from '@/components/shell';
import { PlatformProvider } from '@/lib/platform';
import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router';
import { Suspense } from 'react';

import appCss from '@/styles/app.css?url';

// Sets the dark class before the first paint, so the page does not flash white.
const early = "document.documentElement.classList.toggle('dark', matchMedia('(prefers-color-scheme: dark)').matches)";

export const Route = createRootRoute({
	head: () => ({
		meta: [
			{ charSet: 'utf-8' },
			{ name: 'viewport', content: 'width=device-width, initial-scale=1' },
			{ title: 'radan-ui' },
		],
		links: [{ rel: 'stylesheet', href: appCss }],
	}),
	component: () => (
		<html lang="en" suppressHydrationWarning>
			<head>
				<HeadContent />
				<script dangerouslySetInnerHTML={{ __html: early }} />
			</head>
			<body>
				<PlatformProvider>
					<Shell>
						<Outlet />
					</Shell>
				</PlatformProvider>
				<Scripts />
			</body>
		</html>
	),
	// The Suspense matches the one a route puts around its page, which is what 404.html was prerendered with.
	notFoundComponent: () => (
		<Suspense>
			<NotFound />
		</Suspense>
	),
});
