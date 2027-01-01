import headless from '../generated/headless.json' with { type: 'json' };
import webOnly from '../generated/web-only.json' with { type: 'json' };
import written from '../generated/written.json' with { type: 'json' };
import { entryOf } from './entry.ts';

export type Page = { name: string; slug: string };

const kebab = (name: string) => name.replace(/\B([A-Z])/g, '-$1').toLowerCase();

/** The Start pages. One without a slug is not written yet. */
export const start: { name: string; text: string; slug?: string }[] = [
	{ name: 'Overview', text: 'What radan-ui is, for the web and for React Native.', slug: '' },
	{ name: 'Install', text: 'Add the package and its theme to a web or Expo app.', slug: 'install' },
	{ name: 'Theme', text: 'Colours, radius, shadows and type, as CSS variables.', slug: 'theme' },
	{ name: 'Page transitions', text: 'Screen changes that feel native, on both sides.', slug: 'page-transitions' },
	{ name: 'For AI agents', text: 'Every page as Markdown, and one file with all of them.', slug: 'for-ai-agents' },
	{ name: 'What is new', text: 'What changed in each version, and what to update.', slug: 'what-is-new' },
];

export const groups: { title: string; words: string; items: string[] }[] = [
	{
		title: 'Actions and fields',
		words: 'Buttons, text fields, boxes, switches, numbers and sliders.',
		items: ['Button', 'Input', 'Checkbox', 'Switch', 'Chip', 'Stepper', 'Slider'],
	},
	{
		title: 'Showing data',
		words: 'Cards, rows, tables, status pills, avatars and shares of a total.',
		items: ['Card', 'Badge', 'Avatar', 'DataRow', 'RecordList', 'DataTable', 'SplitBar'],
	},
	{ title: 'Feedback', words: 'Notes, short messages and error screens.', items: ['Callout', 'Toast', 'AppState'] },
	{
		title: 'Navigation',
		words: 'The frame, tabs, menus, the phone bar and page changes.',
		items: ['AppShell', 'Tabs', 'PhoneTopBar', 'ResponsiveMenu', 'PageTransition', 'TanStack adapter'],
	},
	{
		title: 'Opening and closing',
		words: 'Sheets, confirmations, the add panel, folding rows and smooth reveals.',
		items: ['Sheet', 'AlertDialog', 'AddPanel', 'Disclosure', 'Collapse'],
	},
	{
		title: 'Loading',
		words: 'Skeletons that match the real size.',
		items: ['Bone', 'BoneLine', 'BonePill', 'BoneText', 'BoneTextLine', 'BoneRegion', 'LoadGuard'],
	},
];

/** The section a page belongs to, for the search results and the breadcrumb. */
export const sectionOf = (slug: string) => (slug.startsWith('components/') ? 'Components' : 'Start');

/** The lead of a page that says one thing per platform. `web` is the description of its MDX file (checked by `check:output`). */
export const leads = new Map([
	[
		'install',
		{ web: 'For a React 19.2 or later app with Tailwind CSS 4.', native: 'For an Expo app with NativeWind 5.' },
	],
]);

export const slugOf = (name: string) => kebab(name.replace('TanStack adapter', 'tanstack-router'));
/** The name of a component from its page name: `data-table` -> `DataTable`. */
export const componentName = (slug: string) => groups.flatMap((g) => g.items).find((n) => slugOf(n) === slug) ?? slug;
/** Why a component has no native version (and the issue that follows it), or nothing when it has one. `web-only.json` lists the ones that will get one, `headless.json` the ones that never do. */
export const webOnlyOf = (slug: string) => {
	const entry = entryOf(slug);
	const never = Object.entries<{ reason: string }>(headless).find(([k]) => k === entry)?.[1];
	// A component that will never be native has no work to follow: keep the reason only.
	if (never) {
		return { reason: never.reason };
	}
	return Object.entries<{ reason: string; issue?: string }>(webOnly).find(([k]) => k === entry)?.[1];
};
export const isWritten = (slug: string) => written.includes(slug);

/** The pages that exist, in reading order: the Previous / Next buttons walk this list. */
export const order: Page[] = [
	...start.flatMap((p) => (p.slug === undefined ? [] : [{ name: p.name, slug: p.slug }])),
	...groups
		.flatMap((g) => g.items.map((name) => ({ name, slug: `components/${slugOf(name)}` })))
		.filter((p) => isWritten(p.slug.replace('components/', ''))),
];

/** The group of a component page, for the breadcrumb and the open menu group. */
export const groupOf = (slug: string) =>
	groups.find((g) => g.items.some((n) => `components/${slugOf(n)}` === slug))?.title;
