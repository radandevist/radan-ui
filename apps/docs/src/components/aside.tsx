import { entryOf } from '@/lib/entry';
import { go } from '@/lib/spot';
import { Button } from '@radandevist/radan-ui/button';
import { useEffect, useRef, useState } from 'react';

import { useCopy } from './code';
import { Icon, paths } from './icon';

/** Keeps the current entry in view when the list is taller than the window. */
const reveal = (e: HTMLElement | null) => {
	const c = e?.closest<HTMLElement>('[data-aside]');
	if (!c || !e) {
		return;
	}
	const a = e.getBoundingClientRect();
	const b = c.getBoundingClientRect();
	if (a.top < b.top + 40) {
		c.scrollTop += a.top - b.top - 80;
	} else if (a.bottom > b.bottom - 40) {
		c.scrollTop += a.bottom - b.bottom + 80;
	}
};
type Entry = { id: string; text: string; sub: boolean };

/** The right column: Copy Markdown, the source, and « On this page » with every option by name. */
export const Aside = ({ slug }: { slug: string }) => {
	const [list, setList] = useState<Entry[]>([]);
	const [on, setOn] = useState('');
	const base = import.meta.env.BASE_URL;
	const [label, copy] = useCopy(async () => {
		const r = await fetch(`${base}${slug || 'index'}.md`);
		if (!r.ok) {
			throw new Error(`no Markdown for ${slug}`);
		}
		return r.text();
	}, 'Copy Markdown');

	// The headings are read from the page itself, again each time its content changes: a new page, the other platform.
	useEffect(() => {
		const main = document.querySelector('main')!;
		const pad = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
		let heads: HTMLElement[] = [];
		const mark = () => {
			const end = scrollY > 40 && innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
			const above = [...heads]
				.reverse()
				.find((h) => h.getBoundingClientRect().top < Number.parseFloat(getComputedStyle(h).scrollMarginTop) + pad + 12);
			setOn((end ? heads.at(-1) : (above ?? heads[0]))?.id ?? '');
		};
		const scan = () => {
			heads = [...main.querySelectorAll<HTMLElement>('[data-h]')];
			const next = heads.map((h) => ({ id: h.id, text: h.dataset.h || h.textContent!, sub: h.id.startsWith('o-') }));
			setList((old) => (JSON.stringify(old) === JSON.stringify(next) ? old : next));
			mark();
		};
		let frame = 0;
		const observer = new MutationObserver(() => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(scan);
		});
		observer.observe(main, { childList: true, subtree: true });
		scan();
		addEventListener('scroll', mark, { passive: true });
		return () => {
			observer.disconnect();
			removeEventListener('scroll', mark);
		};
	}, []);

	// The last options cannot reach the top of the window: the click decides, not the scroll.
	const settle = useRef(0);
	const jump = (id: string) => {
		go(id);
		clearTimeout(settle.current);
		settle.current = window.setTimeout(() => setOn(id), 80);
	};
	const component = slug.startsWith('components/') ? slug.slice('components/'.length) : '';
	return (
		<div data-aside className="sticky top-14 max-h-[calc(100vh-3.5rem)] overflow-y-auto pt-12 pr-6 pb-24">
			<div className="mb-5 border-b border-border pb-5">
				<Button
					variant="ghost"
					size="sm"
					className="-ml-3 w-full justify-start gap-2.5 text-foreground-secondary"
					onPress={copy}
				>
					<Icon d={paths.copy} />
					{label}
				</Button>
				{component && (
					<Button
						variant="ghost"
						size="sm"
						className="-ml-3 w-full justify-start gap-2.5 text-foreground-secondary"
						nativeButton={false}
						role="link"
						render={
							<a
								href={`https://github.com/radandevist/radan-ui/tree/main/packages/radan-ui/src/components/${entryOf(component)}`}
								target="_blank"
								rel="noreferrer"
							/>
						}
					>
						<Icon d={paths.source} />
						View the source
					</Button>
				)}
			</div>
			{list.length > 0 && (
				<>
					<p className="mb-2 flex items-center gap-2 text-sm font-medium">
						<Icon d={paths.list} />
						On this page
					</p>
					<div className="border-l border-border">
						{list.map((h) => (
							<button
								key={h.id}
								type="button"
								aria-current={on === h.id ? 'location' : undefined}
								ref={on === h.id ? reveal : undefined}
								onClick={() => jump(h.id)}
								className={`-ml-px block w-full cursor-pointer truncate border-l-2 text-left ${h.sub ? 'min-h-7 pl-7 font-mono text-[13px]' : 'min-h-8 pl-4 text-sm font-medium'} ${on === h.id ? 'border-foreground text-foreground' : `border-transparent hover:text-foreground ${h.sub ? 'text-muted-foreground' : 'text-foreground-secondary'}`}`}
							>
								{h.text}
							</button>
						))}
					</div>
				</>
			)}
		</div>
	);
};
