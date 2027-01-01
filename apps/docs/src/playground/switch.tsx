import { Switch } from '@radandevist/radan-ui/switch';

import { bool, definePlayground, pick, text } from './kit';

export default definePlayground({
	controls: {
		size: pick('default', 'default', 'sm'),
		disabled: bool(),
		readOnly: bool(),
		invalid: bool(),
		'Switch.Label': text('Notifications'),
		'Switch.Description': text('Sent by e-mail.'),
	},
	view: (v) => (
		<Switch.Field className="w-80 max-w-full" disabled={v.disabled === true} invalid={v.invalid === true}>
			<Switch.Label>{String(v['Switch.Label'])}</Switch.Label>
			{v['Switch.Description'] ? <Switch.Description>{String(v['Switch.Description'])}</Switch.Description> : null}
			<Switch defaultChecked size={v.size === 'sm' ? 'sm' : 'default'} readOnly={v.readOnly === true} />
		</Switch.Field>
	),
	code: (v, attrs) =>
		[
			"import { Switch } from '@radandevist/radan-ui/switch';",
			'',
			`<Switch.Field${v.disabled ? ' disabled' : ''}${v.invalid ? ' invalid' : ''}>`,
			`  <Switch.Label>${String(v['Switch.Label'])}</Switch.Label>`,
			...(v['Switch.Description']
				? [`  <Switch.Description>${String(v['Switch.Description'])}</Switch.Description>`]
				: []),
			`  <Switch checked={on} onCheckedChange={setOn}${attrs(['size', 'readOnly'])} />`,
			'</Switch.Field>',
		].join('\n'),
});
