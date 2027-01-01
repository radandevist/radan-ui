import { Badge } from '@radandevist/radan-ui/badge';

import { bool, definePlayground, oneOf, pick, text } from './kit';

const tones = ['neutral', 'success', 'warning', 'danger', 'info'] as const;

export default definePlayground({
	controls: {
		tone: pick('success', ...tones),
		'Badge.Dot': bool(false),
		'Badge.Label': text('Paid'),
	},
	view: (v) => (
		<Badge tone={oneOf(tones, v.tone)}>
			{v['Badge.Dot'] === true ? <Badge.Dot /> : null}
			{String(v['Badge.Label'])}
		</Badge>
	),
	code: (v) =>
		[
			"import { Badge } from '@radandevist/radan-ui/badge';",
			'',
			`<Badge tone="${oneOf(tones, v.tone)}">`,
			...(v['Badge.Dot'] === true ? ['  <Badge.Dot />'] : []),
			`  ${String(v['Badge.Label'])}`,
			'</Badge>',
		].join('\n'),
});
