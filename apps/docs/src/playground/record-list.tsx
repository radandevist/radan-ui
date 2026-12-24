import { RecordList } from '@radandevist/radan-ui/record-list';

import { bool, definePlayground } from './kit';

const sales = [
	{ code: 'V-118', item: 'Dancing cactus', status: 'Paid', details: 'Hery · 25,000 Ar · 14/12' },
	{ code: 'V-117', item: 'Table lamp', status: 'Deposit', details: 'Fanja · 95,000 Ar · 13/12' },
] as const;

export default definePlayground({
	controls: {
		'RecordList.Item.onPress': bool(true),
		'RecordList.Status': bool(true),
		'RecordList.Details': bool(true),
	},
	view: (v) => (
		<div className="w-full max-w-sm">
			<RecordList>
				{sales.map((sale) => (
					<RecordList.Item key={sale.code} onPress={v['RecordList.Item.onPress'] === true ? () => {} : undefined}>
						<RecordList.Title>
							{sale.code} · {sale.item}
						</RecordList.Title>
						{v['RecordList.Status'] === true && <RecordList.Status>{sale.status}</RecordList.Status>}
						{v['RecordList.Details'] === true && <RecordList.Details>{sale.details}</RecordList.Details>}
					</RecordList.Item>
				))}
			</RecordList>
		</div>
	),
	code: (v) =>
		[
			"import { RecordList } from '@radandevist/radan-ui/record-list';",
			'',
			'<RecordList>',
			'  {sales.map((sale) => (',
			`    <RecordList.Item key={sale.code}${v['RecordList.Item.onPress'] ? ' onPress={() => open(sale)}' : ''}>`,
			'      <RecordList.Title>',
			'        {sale.code} · {sale.item}',
			'      </RecordList.Title>',
			...(v['RecordList.Status'] ? ['      <RecordList.Status>{sale.status}</RecordList.Status>'] : []),
			...(v['RecordList.Details'] ? ['      <RecordList.Details>{sale.details}</RecordList.Details>'] : []),
			'    </RecordList.Item>',
			'  ))}',
			'</RecordList>',
		].join('\n'),
});
