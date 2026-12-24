import { Icon } from '@/components/icon';
import { icons } from '@/components/notice';
import { Callout } from '@radandevist/radan-ui/callout';

import { definePlayground, oneOf, pick, text } from './kit';

const tones = ['warning', 'info'] as const;

export default definePlayground({
	controls: {
		tone: pick('warning', ...tones),
		'Callout.Text': text('No size written: check it'),
	},
	view: (v) => {
		const tone = oneOf(tones, v.tone);
		return (
			<Callout tone={tone}>
				<Callout.Icon label={tone === 'info' ? 'Info:' : 'Warning:'}>
					<Icon d={tone === 'info' ? icons.note : icons.warning} className="size-5" />
				</Callout.Icon>
				<Callout.Text>{String(v['Callout.Text'])}</Callout.Text>
			</Callout>
		);
	},
	code: (v) => {
		const info = v.tone === 'info';
		return `import { Callout } from '@radandevist/radan-ui/callout';\n\n<Callout tone="${v.tone}">\n  <Callout.Icon label="${info ? 'Info' : 'Warning'}">\n    <${info ? 'Info' : 'Alert'}Icon />\n  </Callout.Icon>\n  <Callout.Text>${v['Callout.Text']}</Callout.Text>\n</Callout>`;
	},
});
