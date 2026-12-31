// The two rules that decide how a name looks as an avatar: its letters and its colour. Pure, so a list of rows can
// compute them without any state.

const PALETTE_SIZE = 8;

const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' });

/** The first user-perceived character: a whole emoji, a letter with its accent, never half a surrogate pair. */
const first = (text: string): string => {
	for (const { segment } of graphemes.segment(text)) {
		return segment;
	}
	return '';
};

/** The first two letters of one word (an e-mail's local part has no words to take one letter from). */
const firstTwo = (word: string): string => {
	const one = first(word);
	return `${one}${first(word.slice(one.length))}`;
};

/**
 * One letter from the first and the last word of a name (`Mia Dupont` gives MD, `Acme` gives A). For an e-mail
 * address: one letter from the first two parts of its local part (`lucas.bertin@x` gives LB), else its first two
 * letters (`tiana@x` gives TI). Nothing to read gives `?`.
 */
export const toInitials = (name: string): string => {
	const at = name.indexOf('@');
	if (at > 0) {
		const [one, two] = name
			.slice(0, at)
			.trim()
			.split(/[.\-+_\s]+/)
			.filter(Boolean);
		if (one && two) {
			return `${first(one.toUpperCase())}${first(two.toUpperCase())}`;
		}
		return one ? firstTwo(one.toUpperCase()) : '?';
	}
	const words = name.split(/\s+/).filter(Boolean);
	const [head] = words;
	if (head === undefined) {
		return '?';
	}
	const tail = words.length > 1 ? words.at(-1) : undefined;
	return `${first(head.toUpperCase())}${tail === undefined ? '' : first(tail.toUpperCase())}`;
};

/** The colour of a name, 1 to 8: the same name always gets the same one. A rolling hash of its code points. */
export const paletteIndex = (name: string): number => {
	let hash = 0;
	for (const char of name) {
		hash = (hash * 31 + (char.codePointAt(0) ?? 0)) % 997;
	}
	return (hash % PALETTE_SIZE) + 1;
};
