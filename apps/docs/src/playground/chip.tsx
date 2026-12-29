import { Chip } from '@radandevist/radan-ui/chip';

import { bool, definePlayground, text } from './kit';

export default definePlayground({
	controls: {
		pressed: bool(false),
		'Chip.Label': text('Mia Dupont'),
	},
	view: (v) => (
		<Chip accessibilityLabel={`Remove ${String(v['Chip.Label'])}`} pressed={v.pressed === true ? true : undefined}>
			<Chip.Label>{String(v['Chip.Label'])}</Chip.Label>
			<Chip.Remove />
		</Chip>
	),
	code: (v) =>
		[
			"import { Chip } from '@radandevist/radan-ui/chip';",
			'',
			`<Chip accessibilityLabel="Remove ${String(v['Chip.Label'])}" onPress={remove}${v.pressed === true ? ' pressed' : ''}>`,
			`  <Chip.Label>${String(v['Chip.Label'])}</Chip.Label>`,
			'  <Chip.Remove />',
			'</Chip>',
			'',
			'// A counter that switches a view: give it `pressed` and plain text.',
			'<Chip pressed={onlyChosen} accessibilityLabel="Show my choices" onPress={toggle}>',
			'  +98',
			'</Chip>',
		].join('\n'),
});
