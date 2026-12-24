import type { Playground } from './kit';

/** Every `<name>.tsx` of this folder, by name: the page `components/<name>` plays with it. */
const files = import.meta.glob<Playground>('./*.tsx', { eager: true, import: 'default' });
export const playgrounds = Object.fromEntries(Object.entries(files).map(([path, p]) => [path.slice(2, -4), p]));
