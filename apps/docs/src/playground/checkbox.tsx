import { Checkbox } from '@radandevist/radan-ui/checkbox';

import { bool, definePlayground, text } from './kit';

export default definePlayground({
	controls: {
		indeterminate: bool(),
		disabled: bool(),
		readOnly: bool(),
		invalid: bool(),
		'Checkbox.Label': text('Send me news'),
		'Checkbox.Description': text('One mail a month.'),
	},
	view: (v) => (
		<Checkbox.Field disabled={v.disabled === true} invalid={v.invalid === true}>
			<Checkbox defaultChecked indeterminate={v.indeterminate === true} readOnly={v.readOnly === true} />
			<Checkbox.Label>{String(v['Checkbox.Label'])}</Checkbox.Label>
			{v['Checkbox.Description'] ? (
				<Checkbox.Description>{String(v['Checkbox.Description'])}</Checkbox.Description>
			) : null}
		</Checkbox.Field>
	),
	code: (v, attrs) =>
		[
			"import { Checkbox } from '@radandevist/radan-ui/checkbox';",
			'',
			`<Checkbox.Field${v.disabled ? ' disabled' : ''}${v.invalid ? ' invalid' : ''}>`,
			`  <Checkbox${attrs(['indeterminate', 'readOnly'])} />`,
			`  <Checkbox.Label>${String(v['Checkbox.Label'])}</Checkbox.Label>`,
			...(v['Checkbox.Description']
				? [`  <Checkbox.Description>${String(v['Checkbox.Description'])}</Checkbox.Description>`]
				: []),
			'</Checkbox.Field>',
			'',
			'// In a table row, alone: name it for screen readers.',
			'<Checkbox checked={selected} onCheckedChange={select} accessibilityLabel="Select Mia Dupont" />',
		].join('\n'),
});
