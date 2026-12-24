import { usePlatform } from '@/lib/platform';
import { Link } from '@tanstack/react-router';
import { type ComponentProps, isValidElement, type ReactNode } from 'react';

import { CodeBlock, InlineCode } from './code';
import { H2 } from './heading';
import { Home } from './home';
import { Notice } from './notice';
import { Playground } from './playground';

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

export const mdxComponents = {
	h2: H2,
	p: (props: ComponentProps<'p'>) => <p className="mt-3 leading-7" {...props} />,
	a: ({ href = '', children, className, title }: ComponentProps<'a'>) => {
		const [path = '', hash] = href.split('#');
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
	code: InlineCode,
	pre: Pre,
	Notice,
	Platform,
	Playground,
	Home,
};
