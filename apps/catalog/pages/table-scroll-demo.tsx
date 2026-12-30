import { DataTable, type DataTableColumn } from '@radandevist/radan-ui/data-table';

// One long table in each place it can live, then each way to break the rule (docs/rules/table-scroll.md).
type Place = {
	/** Classes of `<main>`; none: the window scrolls. */
	main?: string;
	/** Classes of the box round the table. */
	box: string;
	/** The box is the body of a dialog. */
	dialog?: boolean;
	/** A 56 px row pinned above the header. */
	toolbar?: boolean;
	top?: string;
	bottom?: string;
	rows?: number;
	/** A second table that follows the rule. */
	healthy?: boolean;
	/** The table is a keyboard grid. */
	grid?: boolean;
};
const MAIN = 'h-dvh overflow-y-auto p-8';
const COLUMN = 'flex min-h-full flex-col';
const PLACES = {
	window: { box: 'flex min-h-dvh flex-col', top: 'md:top-0', bottom: 'md:bottom-0' },
	page: { main: MAIN, box: COLUMN },
	toolbar: { main: MAIN, box: COLUMN, toolbar: true, top: 'md:top-6' },
	drawer: { box: 'fixed inset-y-0 right-0 w-[600px] overflow-y-auto p-8', dialog: true },
	card: { main: MAIN, box: 'overflow-clip rounded-card border p-4' },
	short: { main: MAIN, box: COLUMN, rows: 3 },
	grid: { main: MAIN, box: COLUMN, grid: true },
	fixed: { main: MAIN, box: 'flex h-full min-h-0 flex-col' },
	boxed: { main: MAIN, box: 'max-h-96 overflow-y-auto p-8' },
	'boxed-dialog': { box: 'max-h-96 overflow-y-auto p-8', dialog: true, main: 'fixed inset-y-0 overflow-y-auto' },
	sideways: { main: MAIN, box: 'overflow-x-auto rounded-card border', healthy: true },
	clipped: { main: MAIN, box: 'overflow-hidden rounded-card border p-4' },
	cut: { main: MAIN, box: 'h-96 overflow-clip' },
	covered: { main: MAIN, box: COLUMN, toolbar: true },
	totals: { main: MAIN, box: COLUMN, bottom: 'md:static' },
} satisfies Record<string, Place>;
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

const Orders = ({
	top = 'md:-top-8',
	bottom = 'md:-bottom-8',
	rows,
	grid,
}: Pick<Place, 'top' | 'bottom' | 'rows' | 'grid'>) => (
	<DataTable columns={columns} navigation={grid ? 'grid' : undefined}>
		<DataTable.Table aria-label={grid ? 'Orders' : undefined}>
			<DataTable.Head top={top} />
			<DataTable.Footer totals={new Map([['Code', '60']])} bottom={bottom} />
			<DataTable.Body>
				{codes.slice(0, rows).map((code) => (
					<DataTable.Row key={code}>
						{columns.map(({ id }) => (
							<DataTable.Cell key={id}>{code}</DataTable.Cell>
						))}
					</DataTable.Row>
				))}
			</DataTable.Body>
		</DataTable.Table>
	</DataTable>
);

export const TableScrollDemo = ({ demo }: { demo: Demo }) => {
	const place: Place = PLACES[demo];
	const box = (
		<div className={place.box}>
			<h1 className="shrink-0 py-6">Orders</h1>
			{place.toolbar && <div data-toolbar className="sticky -top-8 z-20 h-14 shrink-0 bg-card" />}
			<Orders top={place.top} bottom={place.bottom} rows={place.rows} grid={place.grid} />
		</div>
	);
	if (place.dialog) {
		return (
			<div role="dialog" aria-label="Orders" className={place.main}>
				{box}
			</div>
		);
	}
	return (
		<main className={place.main}>
			{box}
			{place.healthy && <Orders />}
		</main>
	);
};
