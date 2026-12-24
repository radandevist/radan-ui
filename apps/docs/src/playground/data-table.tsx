import { Icon } from '@/components/icon';
import { EmptyState } from '@radandevist/radan-ui/app-state';
import { DataTable, type DataTableColumn, type DataTableSorting } from '@radandevist/radan-ui/data-table';
import { RecordList } from '@radandevist/radan-ui/record-list';
import { useState } from 'react';

import { bool, definePlayground, pick, type Values } from './kit';

const heights = ['44', '48', '52', '56'] as const;
const rowHeights = [44, 48, 52, 56] as const;
type Row = { code: string; item: string; total: number };
const rows: Row[] = [
	{ code: 'A-1', item: 'Desk lamp', total: 120000 },
	{ code: 'A-2', item: 'Phone case', total: 45000 },
	{ code: 'A-3', item: 'Sports shoes', total: 310000 },
];
const money = (n: number) => `${n.toLocaleString('en-US')} Ar`;
// Only Code and Total are sortable.
const bySorting =
	({ id, direction }: NonNullable<DataTableSorting>) =>
	(a: Row, b: Row) =>
		(id === 'total' ? a.total - b.total : a.code.localeCompare(b.code)) * (direction === 'asc' ? 1 : -1);
const totals = new Map([['total', money(475000)]]);
const paths = {
	code: 'M5 9h14M5 15h14M11 4l-4 16M17 4l-4 16',
	item: 'M12 3l8 4.5v9l-8 4.5l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12l-8-4.5',
	total: 'M7 9a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-10a2 2 0 0 1-2-2zM14 14a2 2 0 1 0 0-4a2 2 0 0 0 0 4',
};
const icon = (d: string) => {
	const ColumnIcon = ({ className }: { className?: string }) => <Icon d={d} className={className} />;
	return ColumnIcon;
};
const icons = { code: icon(paths.code), item: icon(paths.item), total: icon(paths.total) };

const columns = (v: Values): DataTableColumn[] => {
	const sortable = v['Column.sortable'] === true;
	return [
		{ id: 'code', width: 120, icon: icons.code, label: 'Code', sortable },
		{ id: 'item', icon: icons.item, label: 'Item' },
		{ id: 'total', width: 150, icon: icons.total, label: 'Total', sortable, firstDirection: 'desc' },
	];
};

const Example = ({ v }: { v: Values }) => {
	const [sorting, setSorting] = useState<DataTableSorting>(null);
	const sorted = sorting ? [...rows].sort(bySorting(sorting)) : rows;
	const list = v['DataTable.Empty'] === true ? [] : sorted;
	return (
		<div className="w-full">
			<DataTable
				columns={columns(v)}
				sorting={sorting}
				onSorting={setSorting}
				rowHeight={rowHeights.find((h) => String(h) === v.rowHeight) ?? 48}
			>
				<DataTable.Table>
					<DataTable.Head top="md:static" />
					{v['DataTable.Footer'] === true && <DataTable.Footer totals={totals} bottom="md:static" />}
					<DataTable.Body>
						{list.length === 0 && (
							<DataTable.Empty>
								<EmptyState size="compact">
									<EmptyState.Title render={<h3 />}>No orders yet</EmptyState.Title>
									<EmptyState.Text>Orders appear here once they are saved.</EmptyState.Text>
								</EmptyState>
							</DataTable.Empty>
						)}
						{list.map((row) => (
							<DataTable.Row key={row.code}>
								<DataTable.Cell>{row.code}</DataTable.Cell>
								<DataTable.Cell>{row.item}</DataTable.Cell>
								<DataTable.Cell>{money(row.total)}</DataTable.Cell>
							</DataTable.Row>
						))}
					</DataTable.Body>
				</DataTable.Table>
				<DataTable.Cards>
					<RecordList>
						{list.map((row) => (
							<RecordList.Item key={row.code}>
								<RecordList.Title>
									{row.code} · {row.item}
								</RecordList.Title>
								<RecordList.Details>{money(row.total)}</RecordList.Details>
							</RecordList.Item>
						))}
					</RecordList>
				</DataTable.Cards>
			</DataTable>
		</div>
	);
};

export default definePlayground({
	controls: {
		rowHeight: pick('48', ...heights),
		'Column.sortable': bool(true),
		'DataTable.Footer': bool(true),
		'DataTable.Empty': bool(),
	},
	view: (v) => <Example v={v} />,
	code: (v) => {
		const sortable = v['Column.sortable'] ? ', sortable: true' : '';
		const empty = v['DataTable.Empty'] === true;
		return [
			"import { DataTable, type DataTableColumn, type DataTableSorting } from '@radandevist/radan-ui/data-table';",
			...(empty ? ["import { EmptyState } from '@radandevist/radan-ui/app-state';"] : []),
			"import { RecordList } from '@radandevist/radan-ui/record-list';",
			"import { useState } from 'react';",
			'',
			'type Row = { code: string; item: string; total: number };',
			'const rows: Row[] = [',
			"  { code: 'A-1', item: 'Desk lamp', total: 120000 },",
			"  { code: 'A-2', item: 'Phone case', total: 45000 },",
			"  { code: 'A-3', item: 'Sports shoes', total: 310000 },",
			'];',
			"const money = (n: number) => `${n.toLocaleString('en-US')} Ar`;",
			"const totals = new Map([['total', money(475000)]]);",
			'',
			'const columns: DataTableColumn[] = [',
			`  { id: 'code', width: 120, icon: HashIcon, label: 'Code'${sortable} },`,
			"  { id: 'item', icon: PackageIcon, label: 'Item' },",
			`  { id: 'total', width: 150, icon: CashIcon, label: 'Total'${sortable}, firstDirection: 'desc' },`,
			'];',
			'',
			'// The table never sorts: sort the rows from what onSorting reports.',
			'const [sorting, setSorting] = useState<DataTableSorting>(null);',
			'// Only Code and Total are sortable.',
			'const bySorting =',
			'  ({ id, direction }: NonNullable<DataTableSorting>) =>',
			'  (a: Row, b: Row) =>',
			"    (id === 'total' ? a.total - b.total : a.code.localeCompare(b.code)) * (direction === 'asc' ? 1 : -1);",
			'const sorted = sorting ? [...rows].sort(bySorting(sorting)) : rows;',
			'',
			`<DataTable columns={columns} sorting={sorting} onSorting={setSorting}${v.rowHeight === '48' ? '' : ` rowHeight={${v.rowHeight}}`}>`,
			'  <DataTable.Table>',
			'    <DataTable.Head />',
			...(v['DataTable.Footer'] ? ['    <DataTable.Footer totals={totals} />'] : []),
			'    <DataTable.Body>',
			...(empty
				? [
						'      <DataTable.Empty>',
						'        <EmptyState size="compact">',
						'          <EmptyState.Title render={<h3 />}>No orders yet</EmptyState.Title>',
						'          <EmptyState.Text>Orders appear here once they are saved.</EmptyState.Text>',
						'        </EmptyState>',
						'      </DataTable.Empty>',
					]
				: [
						'      {sorted.map((row) => (',
						'        <DataTable.Row key={row.code}>',
						'          <DataTable.Cell>{row.code}</DataTable.Cell>',
						'          <DataTable.Cell>{row.item}</DataTable.Cell>',
						'          <DataTable.Cell>{money(row.total)}</DataTable.Cell>',
						'        </DataTable.Row>',
						'      ))}',
					]),
			'    </DataTable.Body>',
			'  </DataTable.Table>',
			'  <DataTable.Cards>',
			'    <RecordList>',
			'      {sorted.map((row) => (',
			'        <RecordList.Item key={row.code}>',
			'          <RecordList.Title>',
			'            {row.code} · {row.item}',
			'          </RecordList.Title>',
			'          <RecordList.Details>{money(row.total)}</RecordList.Details>',
			'        </RecordList.Item>',
			'      ))}',
			'    </RecordList>',
			'  </DataTable.Cards>',
			'</DataTable>',
		].join('\n');
	},
});
