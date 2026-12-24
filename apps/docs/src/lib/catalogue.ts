export type Page = { name: string; slug: string };

/** The pages that exist. Add a slug here when you add `content/docs/components/<slug>.mdx`; the others show greyed in the menu. */
const written = new Set(['button']);

const kebab = (name: string) => name.replace(/\B([A-Z])/g, '-$1').toLowerCase();

/** The Start pages. One without a slug is not written yet. */
export const start: { name: string; text: string; slug?: string }[] = [
	{ name: 'Overview', text: 'What radan-ui is, for the web and for React Native.', slug: '' },
	{ name: 'Install', text: 'Add the package and its theme to a web or Expo app.', slug: 'install' },
	{ name: 'Theme', text: 'Colours, radius, shadows and type, as CSS variables.' },
	{ name: 'Page transitions', text: 'Screen changes that feel native, on both sides.' },
	{ name: 'For AI agents', text: 'Every page as Markdown, and one file with all of them.' },
	{ name: 'What is new', text: 'What changed in each version, and what to update.' },
];

export const groups: { title: string; words: string; items: string[] }[] = [
	{
		title: 'Actions and fields',
		words: 'Buttons, text fields, numbers and sliders.',
		items: ['Button', 'Input', 'Stepper', 'Slider'],
	},
	{
		title: 'Showing data',
		words: 'Cards, rows, tables and shares of a total.',
		items: ['Card', 'DataRow', 'RecordList', 'DataTable', 'SplitBar'],
	},
	{ title: 'Feedback', words: 'Notes, short messages and error screens.', items: ['Callout', 'Toast', 'AppState'] },
	{
		title: 'Navigation',
		words: 'Tabs, menus, the phone bar and page changes.',
		items: ['Tabs', 'PhoneTopBar', 'ResponsiveMenu', 'PageTransition', 'TanStack adapter'],
	},
	{
		title: 'Opening and closing',
		words: 'Sheets, folding rows and smooth reveals.',
		items: ['Sheet', 'Disclosure', 'Collapse'],
	},
	{
		title: 'Loading',
		words: 'Skeletons that match the real size.',
		items: ['Bone', 'BoneLine', 'BonePill', 'BoneText', 'BoneTextLine', 'BoneRegion', 'LoadGuard'],
	},
];

/** The section a page belongs to, for the search results and the breadcrumb. */
export const sectionOf = (slug: string) => (slug.startsWith('components/') ? 'Components' : 'Start');

/** The lead of a page when the other platform is chosen, for the pages whose lead depends on it. */
export const nativeLead = new Map([['install', 'For an Expo app with NativeWind 5.']]);

export const slugOf = (name: string) => kebab(name.replace('TanStack adapter', 'tanstack-router'));
export const isWritten = (slug: string) => written.has(slug);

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
