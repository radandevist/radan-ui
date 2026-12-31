import { Avatar } from '@radandevist/radan-ui/avatar';

import { definePlayground, oneOf, pick, text } from './kit';

const sizes = ['xs', 'sm', 'md', 'lg', 'xl'] as const;
const kinds = ['person', 'organisation'] as const;

export default definePlayground({
	controls: {
		size: pick('lg', ...sizes),
		kind: pick('person', ...kinds),
		name: text('Mia Dupont'),
	},
	view: (v) => <Avatar name={String(v.name)} size={oneOf(sizes, v.size)} kind={oneOf(kinds, v.kind)} />,
	code: (v) =>
		[
			"import { Avatar } from '@radandevist/radan-ui/avatar';",
			'',
			`<Avatar name="${String(v.name)}" size="${oneOf(sizes, v.size)}" kind="${oneOf(kinds, v.kind)}" src={user.picture} />`,
			'',
			'// Alone, with no name beside it: say who it is.',
			'<Avatar name={user.name} accessibilityLabel={user.name} />',
		].join('\n'),
});
