import { Tabs } from '@radandevist/radan-ui/tabs';
import { useState } from 'react';

import { bool, definePlayground, oneOf, pick } from './kit';

const variants = ['underline', 'segmented'] as const;

const Example = ({ variant, count }: { variant: (typeof variants)[number]; count: boolean }) => {
	const [tab, setTab] = useState('open');
	return (
		<div className="w-full max-w-sm">
			<Tabs value={tab} onValueChange={setTab}>
				<Tabs.List variant={variant} aria-label="Orders">
					<Tabs.Tab value="open">
						Open
						{count && <Tabs.Count>12</Tabs.Count>}
					</Tabs.Tab>
					<Tabs.Tab value="done">
						Done
						{count && <Tabs.Count>3</Tabs.Count>}
					</Tabs.Tab>
				</Tabs.List>
			</Tabs>
		</div>
	);
};

export default definePlayground({
	nativeOnly: ['Tabs.Tab.accessibilityLabel'],
	extra: [
		{
			name: 'render',
			part: 'Tabs.Tab',
			type: 'ReactElement',
			text: 'Renders the tab as another element: a link with `render={<a href="…" />}` or your router\'s `Link`.',
			platform: 'web',
		},
		{
			name: 'aria-label',
			part: 'Tabs.Tab',
			type: 'string',
			text: 'The name a screen reader says, when the label alone is not enough (an icon-only tab). On native it is `accessibilityLabel`.',
			platform: 'web',
		},
	],
	controls: {
		'Tabs.List.variant': pick('underline', ...variants),
		'Tabs.Count': bool(true),
	},
	view: (v) => <Example variant={oneOf(variants, v['Tabs.List.variant'])} count={v['Tabs.Count'] === true} />,
	code: (v) => {
		const count = (n: number) => (v['Tabs.Count'] ? `<Tabs.Count>${n}</Tabs.Count>` : '');
		return `import { Tabs } from '@radandevist/radan-ui/tabs';\n\n<Tabs value={view} onValueChange={setView}>\n  <Tabs.List variant="${v['Tabs.List.variant']}" aria-label="Orders">\n    <Tabs.Tab value="open">Open${count(12)}</Tabs.Tab>\n    <Tabs.Tab value="done">Done${count(3)}</Tabs.Tab>\n  </Tabs.List>\n</Tabs>`;
	},
});
