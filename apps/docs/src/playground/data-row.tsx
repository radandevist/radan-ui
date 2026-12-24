import { Icon } from '@/components/icon';
import { DataRow } from '@radandevist/radan-ui/data-row';
import { SplitBar } from '@radandevist/radan-ui/split-bar';

import { bool, definePlayground, oneOf, pick } from './kit';

const variants = ['divided', 'plain'] as const;
const cart = 'M4 19a2 2 0 1 0 4 0a2 2 0 1 0-4 0M15 19a2 2 0 1 0 4 0a2 2 0 1 0-4 0M17 17h-11v-14h-2M6 5l14 1l-1 7h-13';
const ship = 'M4 18l-1-5h18l-2 4M5 13v-6h8l4 6M7 7v-4h-1';
const rows = [
	{ name: 'Purchase', icon: cart, hint: '16.8 ¥ per piece', second: '16.8 ¥', value: '11,676', tone: 'chart-1' },
	{ name: 'Freight', icon: ship, hint: 'Paid to the forwarder', second: '0.8 kg', value: '28,318', tone: 'chart-2' },
] as const;

export default definePlayground({
	controls: {
		'DataRow.List.variant': pick('divided', ...variants),
		'DataRow.Icon': bool(true),
		'DataRow.Mark': bool(),
		'DataRow.Hint': bool(),
		'DataRow.Secondary': bool(true),
	},
	view: (v) => (
		<div className="w-full max-w-sm">
			<DataRow.List variant={oneOf(variants, v['DataRow.List.variant'])}>
				{rows.map((row) => (
					<DataRow key={row.name}>
						<DataRow.Label>
							{v['DataRow.Icon'] === true && (
								<DataRow.Icon>
									<Icon d={row.icon} className="size-full" />
								</DataRow.Icon>
							)}
							{row.name}
							{v['DataRow.Mark'] === true && (
								<DataRow.Mark>
									<SplitBar.Legend tone={row.tone} />
								</DataRow.Mark>
							)}
							{v['DataRow.Hint'] === true && <DataRow.Hint>{row.hint}</DataRow.Hint>}
						</DataRow.Label>
						{v['DataRow.Secondary'] === true && <DataRow.Secondary>{row.second}</DataRow.Secondary>}
						<DataRow.Value>{row.value}</DataRow.Value>
					</DataRow>
				))}
			</DataRow.List>
		</div>
	),
	code: (v, attrs) => {
		const row = (r: (typeof rows)[number], icon: string) =>
			[
				'  <DataRow>',
				'    <DataRow.Label>',
				...(v['DataRow.Icon'] ? [`      <DataRow.Icon><${icon} /></DataRow.Icon>`] : []),
				`      ${r.name}`,
				...(v['DataRow.Mark'] ? [`      <DataRow.Mark><SplitBar.Legend tone="${r.tone}" /></DataRow.Mark>`] : []),
				...(v['DataRow.Hint'] ? [`      <DataRow.Hint>${r.hint}</DataRow.Hint>`] : []),
				'    </DataRow.Label>',
				...(v['DataRow.Secondary'] ? [`    <DataRow.Secondary>${r.second}</DataRow.Secondary>`] : []),
				`    <DataRow.Value>${r.value}</DataRow.Value>`,
				'  </DataRow>',
			].join('\n');
		return [
			"import { DataRow } from '@radandevist/radan-ui/data-row';",
			...(v['DataRow.Mark'] ? ["import { SplitBar } from '@radandevist/radan-ui/split-bar';"] : []),
			'',
			`<DataRow.List${attrs(['DataRow.List.variant'])}>`,
			row(rows[0], 'CartIcon'),
			row(rows[1], 'ShipIcon'),
			'</DataRow.List>',
		].join('\n');
	},
});
