import { usePlatform } from '@/lib/platform';
import { Link } from '@tanstack/react-router';
import { type ComponentProps, isValidElement, type ReactNode } from 'react';

import { CodeBlock, InlineCode } from './code';
import { H2 } from './heading';
import { Home } from './home';
import { Notice } from './notice';
import { Playground } from './playground';
import { RadiusSamples, ShadowSamples, StatusSwatches, Swatches, TypeSamples } from './theme-samples';

/** Shows its content for one platform only: `<Platform web>` or `<Platform native>`. */
const Platform = ({ web, native, children }: { web?: boolean; native?: boolean; children: ReactNode }) => {
	const { platform } = usePlatform();
	return (platform === 'web' ? web : native) ? <>{children}</> : null;
};

/** A fenced block: ```tsx title="app.css" shows « app.css » over the code. */
const Pre = ({ children }: ComponentProps<'pre'>) => {
	const code = isValidElement<{ children: string; title?: string }>(children) ? children.props : { children: '' };
	return <CodeBlock title={code.title}>{code.children.replace(/\n$/, '')}</CodeBlock>;
};

/** A link in the text is always underlined: colour alone is not a signal. */
const underlined = 'underline decoration-foreground/40 underline-offset-4 hover:decoration-foreground';

export const mdxComponents = {
	h2: H2,
	p: (props: ComponentProps<'p'>) => <p className="mt-3 leading-7" {...props} />,
	a: ({ href = '', children, className: extra, title }: ComponentProps<'a'>) => {
		const className = extra ? `${underlined} ${extra}` : underlined;
		const [path = '', hash] = href.split('#');
		// The Markdown twins and the llms files are real files, not pages of the router.
		if (href.startsWith('/') && /\.(md|txt)$/.test(path)) {
			return (
				<a href={import.meta.env.BASE_URL.replace(/\/$/, '') + href} className={className} title={title}>
					{children}
				</a>
			);
		}
		if (href.startsWith('/')) {
			return (
				<Link to="/$" params={{ _splat: path.slice(1) }} hash={hash} className={className} title={title}>
					{children}
				</Link>
			);
		}
		return (
			<a href={href} className={className} title={title}>
				{children}
			</a>
		);
	},
	h3: (props: ComponentProps<'h3'>) => <h3 className="mt-8 text-lg font-medium" {...props} />,
	ul: (props: ComponentProps<'ul'>) => <ul className="mt-3 list-disc space-y-2 pl-6 leading-7" {...props} />,
	ol: (props: ComponentProps<'ol'>) => <ol className="mt-3 list-decimal space-y-2 pl-6 leading-7" {...props} />,
	// A table scrolls inside its own box: a phone never gets a sideways page.
	table: (props: ComponentProps<'table'>) => (
		<div className="mt-3 overflow-x-auto">
			<table className="w-full border-collapse text-left text-[14px]" {...props} />
		</div>
	),
	th: (props: ComponentProps<'th'>) => <th className="border-b border-border px-3 py-2 font-medium" {...props} />,
	td: (props: ComponentProps<'td'>) => <td className="border-b border-border px-3 py-2 align-top" {...props} />,
	code: InlineCode,
	pre: Pre,
	Notice,
	Platform,
	Playground,
	Home,
	Swatches,
	StatusSwatches,
	RadiusSamples,
	ShadowSamples,
	TypeSamples,
};
