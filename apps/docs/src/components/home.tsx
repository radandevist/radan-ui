import { groups, isWritten, slugOf, start } from '@/lib/catalogue';
import { installCommand } from '@/lib/install';
import { usePlatform } from '@/lib/platform';
import { Link } from '@tanstack/react-router';

import { useCopy } from './code';
import { glyph, Icon } from './icon';

const starting = start.filter((p) => p.name !== 'Overview');

const Row = ({ name, text, slug }: { name: string; text: string; slug?: string }) => {
	const body = (
		<>
			<Icon d={glyph(name)} className="mt-0.5 size-[22px] flex-none text-foreground-secondary" />
			<span>
				<span className="block font-medium">{name}</span>
				<span className="mt-0.5 block text-[15px] leading-6 text-foreground-secondary">{text}</span>
			</span>
		</>
	);
	if (slug === undefined) {
		return <div className="flex gap-4">{body}</div>;
	}
	return (
		<Link
			to="/$"
			params={{ _splat: slug }}
			className="-m-2 flex cursor-pointer gap-4 rounded-xl p-2 text-left hover:bg-foreground/5"
		>
			{body}
		</Link>
	);
};

/** The first page of a group that exists, or nothing. */
const firstOf = (items: string[]) =>
	items.map((n) => `components/${slugOf(n)}`).find((s) => isWritten(s.replace('components/', '')));

export const Home = () => {
	const command = installCommand(usePlatform().platform === 'native');
	const [label, copy] = useCopy(() => command, 'Copy');
	return (
		<>
			<h1 className="text-4xl leading-[1.15] font-medium tracking-[-0.025em]">radan-ui</h1>
			<p className="mt-4 max-w-[36em] text-[19px] leading-[1.55] text-foreground-secondary">
				React components for the web and for React Native. 27 components, one theme, the same import on both sides.
			</p>
			<div className="mt-8 flex max-w-2xl items-center gap-2 rounded-card border border-border pl-4">
				<code className="min-w-0 flex-1 overflow-x-auto py-3.5 font-mono text-sm whitespace-nowrap">{command}</code>
				<button
					type="button"
					onClick={copy}
					className="mr-1.5 h-10 cursor-pointer rounded-lg px-3 text-sm text-foreground-secondary hover:bg-foreground/6"
				>
					{label}
				</button>
			</div>
			<div className="mt-16 grid gap-x-16 gap-y-14 md:grid-cols-2">
				<section>
					<h2 className="mb-7 text-2xl font-medium tracking-[-0.015em]">Start</h2>
					<div className="grid gap-8">
						{starting.map((p) => (
							<Row key={p.name} name={p.name} text={p.text} slug={p.slug} />
						))}
					</div>
				</section>
				<section>
					<h2 className="mb-7 text-2xl font-medium tracking-[-0.015em]">Components</h2>
					<div className="grid gap-8">
						{groups.map((g) => (
							<Row key={g.title} name={g.title} text={g.words} slug={firstOf(g.items)} />
						))}
					</div>
				</section>
			</div>
		</>
	);
};
