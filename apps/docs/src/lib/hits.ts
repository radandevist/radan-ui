import { order } from './catalogue';
import { optionsOf } from './options';

export type Hit = { id: string; url: string; title: string; text: string; where: string; option: boolean };
/** What the static search gives back: a page, a heading (an option is one) or a piece of text, each with its URL. */
export type Found = { id: string; url: string; type: string; content: string };

const plain = (text: string) => text.replace(/`/g, '');
const nameOf = (url: string) => order.find((p) => `/${p.slug}` === url.split('#')[0])?.name ?? '';
const optionText = (url: string) => {
	const [path = '', anchor = ''] = url.split('#');
	return plain(optionsOf(path.replace('/components/', '')).find((o) => `o-${o.name}` === anchor)?.text ?? '');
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
	order.map((p) => ({ id: p.slug, url: `/${p.slug}`, title: p.name, text: '', where: '', option: false }));

/** One row per place: an option shows its explanation under its name, a stray text row is named after its page. */
export const toHits = (found: Found[], query: string): Hit[] => {
	const rows = new Map<string, Hit>();
	for (const f of found) {
		const row = rows.get(f.url);
		if (f.type === 'text' && row) {
			row.text = row.text || plain(f.content);
		} else if (f.type === 'text') {
			rows.set(f.url, { id: f.id, url: f.url, title: nameOf(f.url), text: plain(f.content), where: '', option: false });
		} else {
			const where = f.type === 'page' ? '' : nameOf(f.url);
			const option = f.url.includes('#o-');
			rows.set(f.url, { id: f.id, url: f.url, title: f.content, text: row?.text ?? optionText(f.url), where, option });
		}
	}
	return [...rows.values()].sort((a, b) => rank(a, query) - rank(b, query));
};
