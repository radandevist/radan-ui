import { allPages, type Hit, toHits } from '@/lib/hits';
import { usePlatform } from '@/lib/platform';
import { reach } from '@/lib/spot';
import { Button } from '@radandevist/radan-ui/button';
import { useRouter } from '@tanstack/react-router';
import { useStaticSearch } from 'fumadocs-core/search/client';
import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from 'react';

import { Icon, paths } from './icon';

const Mark = ({ text, q }: { text: string; q: string }) => {
	const w = q.trim().split(/\s+/)[0] ?? '';
	const i = w ? text.toLowerCase().indexOf(w.toLowerCase()) : -1;
	if (i < 0) {
		return <>{text}</>;
	}
	return (
		<>
			{text.slice(0, i)}
			<mark className="rounded-[3px] bg-primary text-primary-foreground">{text.slice(i, i + w.length)}</mark>
			{text.slice(i + w.length)}
		</>
	);
};
const Key = ({ children }: { children: string }) => (
	<kbd className="rounded-md border border-border bg-background px-1.5 font-sans text-[13px] leading-5 text-muted-foreground">
		{children}
	</kbd>
);

// The page is built without a browser, so the key is known only once it runs.
const modKey = {
	subscribe: () => () => {},
	get: () => (/Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘' : 'Ctrl'),
};

let titles: Promise<Map<string, string>> | undefined;
/** The titles of the headings, so that a hit on a text can be named after its section. Fetched once. */
const headingTitles = () =>
	(titles ??= fetch(`${import.meta.env.BASE_URL}api/search`)
		.then((r) => r.json())
		// SAFETY: the shape of the Orama export, as scripts/check-output.ts checks it.
		.then(
			(index: { docs: { docs: Record<string, { url: string; content: string; type: string }> } }) =>
				new Map(
					Object.values(index.docs.docs)
						.filter((r) => r.type === 'heading')
						.map((r): [string, string] => [r.url, r.content]),
				),
		)
		.catch(() => {
			titles = undefined;
			return new Map<string, string>();
		}));

export const Search = () => {
	const box = useRef<HTMLDialogElement>(null);
	const [q, setQ] = useState('');
	const [at, setAt] = useState(0);
	const router = useRouter();
	const { platform, setPlatform } = usePlatform();
	const mod = useSyncExternalStore(modKey.subscribe, modKey.get, () => 'Ctrl');
	const { data, onSearchChange } = useStaticSearch({ from: `${import.meta.env.BASE_URL}api/search` });
	const [headings, setHeadings] = useState(new Map<string, string>());
	const query = q.trim().toLowerCase();
	const hits = query
		? toHits(
				(data?.items ?? []).flatMap((i) => (i.type === 'table' ? [] : [i])),
				query,
				headings,
				platform,
			)
		: allPages();
	const type = (value: string) => {
		setQ(value);
		setAt(0);
		onSearchChange(value.trim());
	};
	const open = () => {
		headingTitles().then(setHeadings);
		type('');
		box.current?.showModal();
	};
	const close = () => box.current?.close();
	// ⌘K / Ctrl K opens the search, and closes it when it is already open.
	const toggle = useEffectEvent(() => (box.current?.open ? close() : open()));
	useEffect(() => {
		const onKey = (e: KeyboardEvent) => {
			if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
				e.preventDefault();
				toggle();
			}
		};
		addEventListener('keydown', onKey);
		return () => removeEventListener('keydown', onKey);
	}, []);
	useEffect(() => {
		document.getElementById(`hit-${at}`)?.scrollIntoView({ block: 'nearest' });
	}, [at]);
	const pick = async (h?: Hit) => {
		if (!h) {
			return;
		}
		close();
		const [path = '', anchor] = h.url.split('#');
		await router.navigate({ to: '/$', params: { _splat: path.replace(/^\//, '') } });
		if (anchor) {
			// A heading of the other platform's content (« Set up Metro » on the web) switches the platform first.
			reach(anchor, () => setPlatform(platform === 'web' ? 'native' : 'web'));
		} else {
			scrollTo(0, 0);
		}
	};
	return (
		<>
			<button
				type="button"
				onClick={open}
				aria-keyshortcuts="Meta+K Control+K"
				className="flex h-10 w-60 cursor-pointer items-center gap-2.5 rounded-xl border border-border bg-popover-surface pr-2 pl-3 text-[15px] text-muted-foreground hover:border-foreground/30 max-md:hidden"
			>
				<Icon d={paths.search} />
				Search
				<span className="ml-auto flex gap-1">
					<Key>{mod}</Key>
					<Key>K</Key>
				</span>
			</button>
			<Button variant="ghost" size="icon" className="size-11 md:hidden" accessibilityLabel="Search" onPress={open}>
				<Icon d={paths.search} className="size-5" />
			</Button>
			<dialog
				ref={box}
				aria-label="Search the documentation"
				onClick={(e) => e.target === box.current && close()}
				className="mx-auto mt-[12vh] w-[calc(100%-2rem)] max-w-xl overflow-hidden rounded-card border border-border bg-popover-surface p-0 text-foreground shadow-2xl backdrop:bg-black/40 max-sm:mt-4"
			>
				<div
					onKeyDown={(e) => {
						if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
							e.preventDefault();
							if (hits.length) {
								setAt((at + (e.key === 'ArrowDown' ? 1 : hits.length - 1)) % hits.length);
							}
						}
						if (e.key === 'Enter' && e.target instanceof HTMLInputElement) {
							e.preventDefault();
							pick(hits[at]);
						}
					}}
				>
					<div className="flex h-14 items-center gap-3 border-b border-border px-4">
						<Icon d={paths.search} className="size-5 flex-none text-muted-foreground" />
						<input
							value={q}
							onChange={(e) => type(e.target.value)}
							role="combobox"
							aria-expanded={hits.length > 0}
							aria-controls="hits"
							aria-activedescendant={hits.length ? `hit-${at}` : undefined}
							aria-label="Search the documentation"
							autoComplete="off"
							placeholder="Search the documentation"
							className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
						/>
						<button type="button" onClick={close} aria-label="Close" className="flex h-11 cursor-pointer items-center">
							<Key>Esc</Key>
						</button>
					</div>
					<div id="hits" role="listbox" aria-label="Results" className="max-h-[min(26rem,60vh)] overflow-y-auto p-2">
						{hits.map((h, i) => (
							<div
								key={h.id + i}
								id={`hit-${i}`}
								role="option"
								aria-selected={i === at}
								onMouseMove={() => at !== i && setAt(i)}
								onClick={() => pick(h)}
								className={`cursor-pointer rounded-lg px-3 py-2.5 ${i === at ? 'bg-foreground/7' : ''}`}
							>
								<p className="flex items-baseline justify-between gap-3">
									<span className={h.option ? 'font-mono text-sm font-medium' : 'font-medium'}>
										<Mark text={h.title} q={q} />
									</span>
									<span className="flex-none text-[13px] text-muted-foreground">{h.where}</span>
								</p>
								{h.text && (
									<p className="mt-0.5 truncate text-sm text-foreground-secondary">
										<Mark text={h.text} q={q} />
									</p>
								)}
							</div>
						))}
						{!hits.length && (
							<p className="px-3 py-8 text-center text-foreground-secondary">
								Nothing found for “{q}”. Try a component or an option, such as “loading”.
							</p>
						)}
					</div>
				</div>
			</dialog>
		</>
	);
};
