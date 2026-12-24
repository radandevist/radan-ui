import { Input } from '@radandevist/radan-ui/input';

import { bool, definePlayground, oneOf, pick, text } from './kit';

const types = ['text', 'email', 'password', 'search', 'tel', 'url', 'number', 'date'] as const;

export default definePlayground({
	webOnly: ['id', 'name'],
	controls: {
		type: pick('text', ...types),
		placeholder: text('Search an order'),
		invalid: bool(),
		disabled: bool(),
	},
	view: (v) => (
		<div className="w-full max-w-sm">
			{/* The key remounts the field: a change of type clears what was typed. */}
			<Input
				key={String(v.type)}
				type={oneOf(types, v.type)}
				placeholder={String(v.placeholder)}
				invalid={v.invalid === true}
				disabled={v.disabled === true}
				accessibilityLabel="Example"
			/>
		</div>
	),
	code: (_v, attrs) =>
		`import { Input } from '@radandevist/radan-ui/input';\n\n<Input\n  value={text}\n  onValueChange={setText}${['type', 'placeholder', 'invalid', 'disabled'].map((k) => attrs([k]).replace(/^ /, '\n  ')).join('')}\n  accessibilityLabel="Example"\n/>`,
});
