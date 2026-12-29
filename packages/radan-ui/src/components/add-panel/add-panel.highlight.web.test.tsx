import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';

import { highlightMatch } from './add-panel.highlight.web';

const html = (text: string, query: string) =>
	renderToStaticMarkup(<>{highlightMatch(text, query)}</>)
		.replaceAll(/<mark[^>]*>/g, '[')
		.replaceAll('</mark>', ']');

test('no search, or no match: the text itself', () => {
	expect(html('Mia Dupont', '')).toBe('Mia Dupont');
	expect(html('Mia Dupont', '   ')).toBe('Mia Dupont');
	expect(html('Mia Dupont', 'zoe')).toBe('Mia Dupont');
});

test('the match is marked, in any case, every time it comes', () => {
	expect(html('Mia Dupont', 'MIA')).toBe('[Mia] Dupont');
	expect(html('Anna Banana', 'an')).toBe('[An]na B[an][an]a');
});

test('accents and case do not matter, in the text or in the search', () => {
	expect(html('Élodie Mia', 'elo')).toBe('[Élo]die Mia');
	expect(html('Elodie Mia', 'ÉLO')).toBe('[Elo]die Mia');
	expect(html('Noël Müller', 'mul')).toBe('Noël [Mül]ler');
});

test('the marked part is the right one after letters that take more than one code unit, or decompose', () => {
	expect(html('😀 Élodie', 'elo')).toBe('😀 [Élo]die');
	// An accent written apart from its letter stays with it.
	expect(html('Ele\u0301na', 'ele')).toBe('[Ele\u0301]na');
	expect(html('Zoë Zoe', 'zoe')).toBe('[Zoë] [Zoe]');
});
