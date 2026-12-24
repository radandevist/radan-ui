import only from '@/generated/only.json';

import { nativeLead, order, sectionOf } from './catalogue';
import { optionsOf } from './options';

export type Hit = { id: string; url: string; title: string; text: string; where: string; option: boolean };
/** What the static search gives back: a page, a heading (an option is one) or a piece of text, each with its URL. */
export type Found = { id: string; url: string; type: string; content: string };

const plain = (text: string) => text.replace(/`/g, '');
/** A sentence that the other platform shows and this one does not. */
const foreign = (text: string, platform: 'web' | 'native') => {
	const c = plain(text).trim();
	const here: string[] = only[platform];
	return !here.includes(c) && only[platform === 'web' ? 'native' : 'web'].includes(c);
};
/** The lead of a page that has one per platform is its first text, at the bare URL; the other platform's is not shown. */
const otherLead = (f: Found, platform: 'web' | 'native') => {
	const native = nativeLead.get(f.url.slice(1));
	if (native === undefined) {
		return false;
	}
	return platform === 'native' ? f.id.endsWith('#0') && f.content !== native : f.content === native;
};
const nameOf = (url: string) => order.find((p) => `/${p.slug}` === url.split('#')[0])?.name ?? '';
const optionText = (url: string) => {
	const [path = '', anchor = ''] = url.split('#');
	return plain(optionsOf(path.replace('/components/', '')).find((o) => o.id === anchor)?.text ?? '');
};

/** Better matches of the title first: the name itself, then a name that starts with the query, then one that holds it. */
const rank = (h: Hit, q: string) => {
	const title = h.title.toLowerCase();
	if (title === q) {
		return 0;
	}
	if (title.startsWith(q)) {
		return 1;
	}
	return title.includes(q) ? 2 : 3;
};

/** The pages, before anything is typed. */
export const allPages = (): Hit[] =>
	order.map((p) => ({
		id: p.slug,
		url: `/${p.slug}`,
		title: p.name,
		text: '',
		where: sectionOf(p.slug),
		option: false,
	}));

/**
 * One row per place: an option shows its explanation under its name, a text row is named after its heading (`headings`
 * maps a URL to the title of its heading).
 */
export const toHits = (
	found: Found[],
	query: string,
	headings: Map<string, string>,
	platform: 'web' | 'native',
): Hit[] => {
	const rows = new Map<string, Hit>();
	for (const f of found) {
		if (f.type === 'text' && (foreign(f.content, platform) || otherLead(f, platform))) {
			continue;
		}
		const row = rows.get(f.url);
		if (f.type === 'text' && row) {
			row.text = row.text || plain(f.content);
		} else if (f.type === 'text') {
			rows.set(f.url, {
				id: f.id,
				url: f.url,
				title: headings.get(f.url) ?? nameOf(f.url),
				text: plain(f.content),
				where: nameOf(f.url),
				option: f.url.includes('#o-'),
			});
		} else {
			const where = f.type === 'page' ? sectionOf(f.url.slice(1)) : nameOf(f.url);
			const option = f.url.includes('#o-');
			rows.set(f.url, { id: f.id, url: f.url, title: f.content, text: row?.text ?? optionText(f.url), where, option });
		}
	}
	// Every word of the query is somewhere in the row.
	const words = query.split(/\s+/);
	const has = (h: Hit) => words.every((w) => `${h.title} ${h.where} ${h.text}`.toLowerCase().includes(w));
	return [...rows.values()]
		.filter(has)
		.sort((a, b) => rank(a, query) - rank(b, query))
		.slice(0, 12);
};
