import { Icon, paths } from '@/components/icon';
import { mdxComponents } from '@/components/mdx';
import { groupOf, nativeLead, order } from '@/lib/catalogue';
import { usePlatform } from '@/lib/platform';
import { docsClient, source } from '@/lib/source';
import { createFileRoute, isNotFound, notFound } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import { staticFunctionMiddleware } from '@tanstack/start-static-server-functions';
import { Suspense, use } from 'react';

const load = createServerFn({ method: 'GET' })
	.validator((slugs: string[]) => slugs)
	.middleware([staticFunctionMiddleware])
	.handler(async ({ data: slugs }) => {
		const page = source.getPage(slugs);
		if (!page) {
			throw notFound();
		}
		return { path: page.path, slug: slugs.join('/'), title: page.data.title, description: page.data.description };
	});

const Content = () => {
	// eslint-disable-next-line no-use-before-define -- the route needs this component, the component reads the route's data at render time
	const { path, slug, title, description } = Route.useLoaderData();
	const page = docsClient.getPage(path);
	if (!page) {
		throw new Error(`unknown page: ${path}`);
	}
	use(page.load());
	const Body = page.body;
	return (
		<>
			{slug && <Title slug={slug} title={title} lead={description} />}
			<Body components={mdxComponents} />
		</>
	);
};

const Page = () => (
	<Suspense>
		<Content />
	</Suspense>
);

export const Route = createFileRoute('/$')({
	component: Page,
	loader: async ({ params }) => {
		// 404.html boots the site on any address: a slug outside the catalogue does not exist, any other failure is one.
		const slugs = params._splat?.split('/').filter(Boolean) ?? [];
		if (!order.some((p) => p.slug === slugs.join('/'))) {
			throw notFound();
		}
		let data;
		try {
			data = await load({ data: slugs });
		} catch (error) {
			throw isNotFound(error) ? notFound() : error;
		}
		await docsClient.getPage(data.path)?.preload();
		return data;
	},
	head: ({ loaderData }) => ({
		meta: loaderData
			? [
					...(loaderData.slug ? [{ title: `${loaderData.title} | radan-ui` }] : []),
					{ name: 'description', content: loaderData.description },
				]
			: [],
	}),
});

const Title = ({ slug, title, lead }: { slug: string; title: string; lead?: string }) => {
	const native = usePlatform().platform === 'native';
	const path = slug.startsWith('components/') ? ['Components', groupOf(slug)!] : ['Start'];
	return (
		<>
			<p className="flex items-center gap-2 text-sm text-muted-foreground">
				{path.map((x, i) => (
					<span key={x} className="flex items-center gap-2">
						{i > 0 && <Icon d={paths.chevron} className="size-3.5" />}
						{x}
					</span>
				))}
			</p>
			<h1 className="mt-6 text-4xl leading-[1.15] font-medium tracking-[-0.025em]">{title}</h1>
			<p className="mt-4 max-w-[42em] text-[19px] leading-[1.55] text-foreground-secondary">
				{(native && nativeLead.get(slug)) || lead}
			</p>
		</>
	);
};
