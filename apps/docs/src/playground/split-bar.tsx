import { SplitBar } from '@radandevist/radan-ui/split-bar';

import { definePlayground, num, oneOf, pick } from './kit';

const tones = ['chart-1', 'chart-2', 'chart-3', 'chart-4'] as const;

export default definePlayground({
	controls: {
		'SplitBar.Segment.value': num(71, 0, 200),
		'SplitBar.Segment.tone': pick('chart-1', ...tones),
	},
	view: (v) => (
		<div className="w-full max-w-sm">
			<SplitBar label="Price per piece, split" locale="en">
				<SplitBar.Segment value={Number(v['SplitBar.Segment.value'])} tone={oneOf(tones, v['SplitBar.Segment.tone'])}>
					Purchase
				</SplitBar.Segment>
				<SplitBar.Segment value={22} tone="chart-2">
					Freight
				</SplitBar.Segment>
				<SplitBar.Segment value={7} tone="chart-3">
					Fees
				</SplitBar.Segment>
			</SplitBar>
		</div>
	),
	code: (v) =>
		[
			"import { SplitBar } from '@radandevist/radan-ui/split-bar';",
			'',
			'<SplitBar label="Price per piece, split" locale="en">',
			`  <SplitBar.Segment value={${v['SplitBar.Segment.value']}} tone="${v['SplitBar.Segment.tone']}">`,
			'    Purchase',
			'  </SplitBar.Segment>',
			'  <SplitBar.Segment value={22} tone="chart-2">',
			'    Freight',
			'  </SplitBar.Segment>',
			'  <SplitBar.Segment value={7} tone="chart-3">',
			'    Fees',
			'  </SplitBar.Segment>',
			'</SplitBar>',
		].join('\n'),
});
