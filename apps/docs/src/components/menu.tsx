import { groupOf, groups, isWritten, order, slugOf, start } from '@/lib/catalogue';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';

import { glyph, Icon, paths } from './icon';

const row = 'flex min-h-9 w-full items-center rounded-lg px-3 text-left text-[15px] max-lg:min-h-11';

/** A page: the current one is a full yellow button, one not written yet is grey and cannot be clicked. */
const Item = ({ name, slug, onGo }: { name: string; slug?: string; onGo: () => void }) =>
	slug === undefined ? (
		<span className={`${row} text-muted-foreground`}>{name}</span>
	) : (
		<Link
			to="/$"
			params={{ _splat: slug }}
			activeOptions={{ exact: true }}
			onClick={onGo}
			className={`${row} hover:bg-foreground/6`}
			activeProps={{
				className: `${row} bg-primary font-medium text-primary-foreground hover:bg-primary`,
				'aria-current': 'page',
			}}
		>
			{name}
		</Link>
	);

const heading = (t: string) => <p className="mt-6 mb-1.5 px-3 text-[13px] text-muted-foreground">{t}</p>;

/** `onGo` runs when a page is chosen, even the current one: the phone menu closes. */
export const Menu = ({ slug, onGo }: { slug: string; onGo: () => void }) => {
	// A page that does not exist (404) opens no group.
	const here = (order.some((p) => p.slug === slug) && groupOf(slug)) || '';
	// The group of the current page is open; a click on a group is kept until the page changes.
	const [choice, setChoice] = useState<{ slug: string; group: string } | null>(null);
	const open = choice?.slug === slug ? choice.group : here;
	return (
		<nav aria-label="Documentation" className="px-3 pt-1 pb-8">
			{heading('Start')}
			{start.map((p) => (
				<Item key={p.name} name={p.name} slug={p.slug} onGo={onGo} />
			))}
			{heading('Components')}
			{groups.map((g) => (
				<div key={g.title}>
					<button
						type="button"
						aria-expanded={open === g.title}
						onClick={() => setChoice({ slug, group: open === g.title ? '' : g.title })}
						className="flex min-h-9 w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 text-left text-[15px] hover:bg-foreground/6 max-lg:min-h-11"
					>
						<Icon d={glyph(g.title)} className="size-4 flex-none text-muted-foreground" />
						{g.title}
						<Icon
							d={paths.chevron}
							className={`ml-auto size-3.5 text-muted-foreground transition-transform ${open === g.title ? 'rotate-90' : ''}`}
						/>
					</button>
					{open === g.title && (
						<div className="my-1 ml-[19px] border-l border-border pl-3">
							{g.items.map((n) => (
								<Item
									key={n}
									name={n}
									slug={isWritten(slugOf(n)) ? `components/${slugOf(n)}` : undefined}
									onGo={onGo}
								/>
							))}
						</div>
					)}
				</div>
			))}
		</nav>
	);
};
