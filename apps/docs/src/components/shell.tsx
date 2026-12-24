import { order } from '@/lib/catalogue';
import { usePlatform } from '@/lib/platform';
import { Button } from '@radandevist/radan-ui/button';
import { Tabs } from '@radandevist/radan-ui/tabs';
import { Link, useLocation } from '@tanstack/react-router';
import { type ReactNode, useEffect, useState, useSyncExternalStore } from 'react';

import { Aside } from './aside';
import { Icon, Logo, paths } from './icon';
import { Menu } from './menu';
import { Search } from './search';

const brand = 'flex h-11 items-center gap-2.5 font-semibold tracking-tight whitespace-nowrap';
const logo = (
	<>
		<Logo />
		<span>radan-ui</span>
	</>
);

const PlatformSwitch = () => {
	const { platform, setPlatform } = usePlatform();
	const choose = (value: string) => {
		if (value === 'web' || value === 'native') {
			setPlatform(value);
		}
	};
	return (
		<Tabs value={platform} onValueChange={choose}>
			<Tabs.List variant="segmented" aria-label="Platform">
				<Tabs.Tab value="web">
					<Icon d={paths.monitor} />
					Web
				</Tabs.Tab>
				<Tabs.Tab value="native">
					<Icon d={paths.phone} />
					Native
				</Tabs.Tab>
			</Tabs.List>
		</Tabs>
	);
};

const systemDark = {
	subscribe: (onChange: () => void) => {
		const query = matchMedia('(prefers-color-scheme: dark)');
		query.addEventListener('change', onChange);
		return () => query.removeEventListener('change', onChange);
	},
	get: () => matchMedia('(prefers-color-scheme: dark)').matches,
};

/**
 * Dark follows the system until the button is used. The class goes on <html>, as the theme expects. Until then the early
 * script of the page owns it: touching it while the page hydrates would flash it off and on.
 */
const useDark = () => {
	const system = useSyncExternalStore(systemDark.subscribe, systemDark.get, () => false);
	const [chosen, setChosen] = useState<boolean | null>(null);
	const dark = chosen ?? system;
	useEffect(() => {
		const html = document.documentElement.classList;
		if (chosen !== null) {
			html.toggle('dark', chosen);
			return;
		}
		const query = matchMedia('(prefers-color-scheme: dark)');
		const follow = () => html.toggle('dark', query.matches);
		query.addEventListener('change', follow);
		return () => query.removeEventListener('change', follow);
	}, [chosen]);
	return [dark, setChosen] as const;
};

const Pager = ({ slug, wide }: { slug: string; wide: boolean }) => {
	const i = order.findIndex((p) => p.slug === slug);
	const a = order[i - 1];
	const b = order[i + 1];
	const width = wide ? 'max-w-[1000px]' : 'max-w-[748px]';
	return (
		<nav
			aria-label="Previous and next page"
			className={`sticky bottom-0 z-20 -mx-5 border-t border-border bg-popover-surface px-5 md:-mx-10 md:px-10 ${wide ? '' : 'xl:-mr-[280px] xl:pr-[280px]'}`}
		>
			<div className={`mx-auto flex justify-between gap-3 py-3 ${width}`}>
				{a ? (
					<Button
						variant="outline"
						className="h-11 px-4"
						nativeButton={false}
						role="link"
						render={<Link to="/$" params={{ _splat: a.slug }} />}
					>
						<Icon d={paths.back} />
						{a.name}
					</Button>
				) : (
					<span />
				)}
				{b && (
					<Button
						variant="outline"
						className="h-11 px-4"
						nativeButton={false}
						role="link"
						render={<Link to="/$" params={{ _splat: b.slug }} />}
					>
						{b.name}
						<Icon d={paths.chevron} />
					</Button>
				)}
			</div>
		</nav>
	);
};

export const Shell = ({ children }: { children: ReactNode }) => {
	const base = import.meta.env.BASE_URL;
	const slug = useLocation({ select: (l) => l.pathname.replace(base, '/').replace(/^\/|\/$/g, '') });
	const [dark, setDark] = useDark();
	// The menu is open for the page it was opened on: a new page closes it.
	const [menuAt, setMenuAt] = useState<string | null>(null);
	const menu = menuAt === slug;
	const label = order.find((p) => p.slug === slug)?.name ?? '';
	// The overview and the pages that do not exist (404) have no right column.
	const wide = slug === '' || !label;
	return (
		<>
			<header className="sticky top-0 z-30 flex h-14 items-center gap-1.5 border-b border-border bg-background px-4 lg:pl-5">
				{/* On the overview the menu marks the current page: the logo is no link there, or the page would have two marks. */}
				{slug === '' ? (
					<span className={brand}>{logo}</span>
				) : (
					<Link to="/$" params={{ _splat: '' }} className={brand}>
						{logo}
					</Link>
				)}
				{label && !wide && (
					<span className="ml-1.5 flex items-center gap-3 text-[15px] max-sm:hidden">
						<span className="text-muted-foreground">/</span>
						{label}
					</span>
				)}
				<div className="ml-auto flex items-center gap-1.5 md:gap-3">
					<Search />
					<div className="w-40 max-sm:w-[136px] max-sm:[&_svg]:hidden sm:w-44">
						<PlatformSwitch />
					</div>
				</div>
				<Button
					variant="ghost"
					size="icon"
					className="size-10 max-lg:hidden"
					accessibilityLabel={dark ? 'Light theme' : 'Dark theme'}
					onPress={() => setDark(!dark)}
				>
					<Icon d={paths.moon} />
				</Button>
				<Button
					variant="ghost"
					size="icon"
					className="size-11 lg:hidden"
					accessibilityLabel="Menu"
					onPress={() => {
						setMenuAt(menu ? null : slug);
						scrollTo(0, 0);
					}}
				>
					<Icon d={paths.menu} className="size-5" />
				</Button>
			</header>
			<div className="lg:grid lg:grid-cols-[268px_minmax(0,1fr)]">
				<aside className={menu ? 'block' : 'max-lg:hidden'}>
					<div className="lg:sticky lg:top-14 lg:h-[calc(100vh-3.5rem)] lg:overflow-y-auto">
						<Menu slug={slug} onGo={() => setMenuAt(null)} />
					</div>
				</aside>
				<div
					className={`min-h-[calc(100vh-3.5rem)] min-w-0 border-border bg-popover-surface lg:border-l ${wide ? '' : 'xl:grid xl:grid-cols-[minmax(0,1fr)_240px]'} ${menu ? 'max-lg:hidden' : ''}`}
				>
					<main className="flex min-h-[calc(100vh-3.5rem)] min-w-0 flex-col px-5 md:px-10">
						<div className={`mx-auto w-full flex-1 pt-10 pb-20 lg:pt-14 ${wide ? 'max-w-[1000px]' : 'max-w-[748px]'}`}>
							{children}
						</div>
						{label && <Pager slug={slug} wide={wide} />}
					</main>
					{!wide && (
						<div className="max-xl:hidden">
							<Aside slug={slug} />
						</div>
					)}
				</div>
			</div>
		</>
	);
};
