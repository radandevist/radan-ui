import { DataTable, type DataTableColumn } from '@radandevist/radan-ui/data-table';

// One long table in each place it can live (docs/rules/table-scroll.md). `fixed` and `clipped` break the rule on purpose.
const PLACES = {
	window: { scroller: '', column: 'flex min-h-dvh flex-col' },
	page: { scroller: 'h-dvh overflow-y-auto p-8', column: 'flex min-h-full flex-col' },
	drawer: { scroller: 'ml-auto flex h-dvh w-[600px] flex-col overflow-y-auto p-8', column: '' },
	card: { scroller: 'h-dvh overflow-y-auto p-8', column: 'overflow-clip rounded-card border p-4' },
	fixed: { scroller: 'h-dvh overflow-y-auto p-8', column: 'flex h-full min-h-0 flex-col' },
	clipped: { scroller: 'h-dvh overflow-y-auto p-8', column: 'overflow-hidden rounded-card border p-4' },
	short: { scroller: 'h-dvh overflow-y-auto p-8', column: 'flex min-h-full flex-col' },
} as const;
type Demo = keyof typeof PLACES;

export const isTableScrollDemo = (name: string | null): name is Demo => name !== null && Object.hasOwn(PLACES, name);

const Dot = ({ className }: { className?: string }) => <svg viewBox="0 0 24 24" className={className} />;
const columns: DataTableColumn[] = ['Code', 'Item', 'Date', 'Total'].map((label) => ({
	id: label,
	width: 300,
	icon: Dot,
	label,
}));
const codes = Array.from({ length: 60 }, (_, i) => `A-${i + 1}`);

export const TableScrollDemo = ({ demo }: { demo: Demo }) => {
	const { scroller, column } = PLACES[demo];
	const inWindow = demo === 'window';
	return (
		<main className={scroller}>
			<div className={column}>
				<h1 className="shrink-0 py-6">Orders</h1>
				<DataTable columns={columns}>
					<DataTable.Table>
						<DataTable.Head top={inWindow ? 'md:top-0' : 'md:-top-8'} />
						<DataTable.Footer totals={new Map([['Code', '60']])} bottom={inWindow ? 'md:bottom-0' : 'md:-bottom-8'} />
						<DataTable.Body>
							{codes.slice(0, demo === 'short' ? 3 : undefined).map((code) => (
								<DataTable.Row key={code}>
									{columns.map(({ id }) => (
										<DataTable.Cell key={id}>{code}</DataTable.Cell>
									))}
								</DataTable.Row>
							))}
						</DataTable.Body>
					</DataTable.Table>
				</DataTable>
			</div>
		</main>
	);
};
