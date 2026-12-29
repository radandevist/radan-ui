import type { ReactNode } from 'react';

/** A letter without its accent and in lower case: « É » and « e » are the same to a person who searches. */
const fold = (letter: string) => letter.normalize('NFD').replaceAll(/\p{M}/gu, '').toLowerCase();

/**
 * The text with the parts that match the search in a `mark`, ignoring case and accents. Without a search, or without a
 * match, the text itself. Replace it with the `highlight` prop of `AddPanel.List`.
 */
export const highlightMatch = (text: string, query: string): ReactNode => {
	const wanted = [...query.trim()].map(fold).join('');
	if (wanted === '') {
		return text;
	}
	const parts: ReactNode[] = [];
	let done = 0;
	const mark = (from: number, to: number) => {
		parts.push(
			text.slice(done, from),
			<mark key={from} className="rounded-xs bg-primary/40 text-inherit">
				{text.slice(from, to)}
			</mark>,
		);
		done = to;
	};
	// Plain ASCII (most names): a letter is one letter, so the places in the folded text are the places in the text.
	if (/^\p{ASCII}*$/u.test(text)) {
		const lower = text.toLowerCase();
		for (let found = lower.indexOf(wanted); found !== -1; found = lower.indexOf(wanted, found + wanted.length)) {
			mark(found, found + wanted.length);
		}
		return parts.length === 0 ? text : [...parts, text.slice(done)];
	}
	// The text folded letter by letter, and for each folded letter the place where its original letter starts and ends.
	let folded = '';
	const starts: number[] = [];
	const ends: number[] = [];
	let at = 0;
	for (const letter of text) {
		const plain = fold(letter);
		if (plain === '' && ends.length > 0) {
			// An accent written apart from its letter belongs to that letter: a mark never cuts between them.
			ends[ends.length - 1] = at + letter.length;
		}
		for (const piece of plain) {
			folded += piece;
			// One entry per UTF-16 unit of the folded text, so `folded.indexOf` gives a place in these lists.
			for (let unit = 0; unit < piece.length; unit++) {
				starts.push(at);
				ends.push(at + letter.length);
			}
		}
		at += letter.length;
	}
	for (let found = folded.indexOf(wanted); found !== -1; found = folded.indexOf(wanted, found + wanted.length)) {
		mark(starts[found] ?? 0, ends[found + wanted.length - 1] ?? text.length);
	}
	return parts.length === 0 ? text : [...parts, text.slice(done)];
};
