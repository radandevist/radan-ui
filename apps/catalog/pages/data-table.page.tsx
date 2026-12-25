import { BoneLine } from '@radandevist/radan-ui/bone-line';
import { BonePill } from '@radandevist/radan-ui/bone-pill';
import { DataTable, type DataTableColumn, type DataTableSorting } from '@radandevist/radan-ui/data-table';
import { useState } from 'react';

import { isTableScrollDemo, TableScrollDemo } from './table-scroll-demo';

// A catalog page: the list table in each of its states, statically (no clock, no randomness). From md the table, below
// it the cards the app supplies (`DataTable.Cards`).
// A 24-viewBox stroke icon, like the ones the apps pass.
const icon = (d: string) => {
	const CatalogIcon = ({ className }: { className?: string }) => (
		<svg
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth={2}
			strokeLinecap="round"
			strokeLinejoin="round"
			className={className}
			aria-hidden="true"
		>
			<path d={d} />
		</svg>
	);
	return CatalogIcon;
};

const Hash = icon('M5 9l14 0M5 15l14 0M11 4l-4 16M17 4l-4 16');
const Package = icon('M12 3l8 4.5v9l-8 4.5l-8-4.5v-9l8-4.5M12 12l8-4.5M12 12v9M12 12l-8-4.5');
const Calendar = icon(
	'M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-12a2 2 0 0 1-2-2v-12M16 3v4M8 3v4M4 11h16',
);
const Cash = icon(
	'M7 9a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-10a2 2 0 0 1-2-2v-6M14 14a2 2 0 1 0 0-4a2 2 0 0 0 0 4',
);

const columns: DataTableColumn[] = [
	{ id: 'id', width: 140, icon: Hash, label: 'Code', sortable: true },
	{ id: 'item', width: 280, icon: Package, label: 'Item' },
	{ id: 'date', width: 150, icon: Calendar, label: 'Date', sortable: true },
	{ id: 'total', width: 150, icon: Cash, label: 'Total', sortable: true, firstDirection: 'desc' },
];

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
	<section className="mb-8">
		<h2 className="mb-3 text-sm font-semibold text-muted-foreground">{title}</h2>
		{children}
	</section>
);

const Cards = ({ children }: { children: string }) => (
	<DataTable.Cards>
		<div className="rounded-card border bg-card p-4 text-sm">{children}</div>
	</DataTable.Cards>
);

const totals = new Map([
	['id', '4 rows'],
	['total', '1 480 000 Ar'],
]);

const rows = [
	['A-1', 'Desk lamp', '12 Nov 2026', '120 000 Ar'],
	['A-2', 'Phone case', '14 Nov 2026', '45 000 Ar'],
	['A-3', 'Sports shoes', '15 Nov 2026', '310 000 Ar'],
	['A-4', 'Standing desk', '18 Nov 2026', '1 005 000 Ar'],
];

const Plain = () => {
	const [sorting, setSorting] = useState<DataTableSorting>({ id: 'total', direction: 'desc' });
	return (
		<DataTable columns={columns} sorting={sorting} onSorting={setSorting}>
			<DataTable.Table>
				<DataTable.Head top="md:static" />
				<DataTable.Footer totals={totals} bottom="md:static" />
				<DataTable.Body>
					{rows.map(([id, item, date, total]) => (
						<DataTable.Row key={id}>
							<DataTable.Cell>
								<span className="font-semibold">{id}</span>
							</DataTable.Cell>
							<DataTable.Cell>{item}</DataTable.Cell>
							<DataTable.Cell>{date}</DataTable.Cell>
							<DataTable.Cell className="text-right tabular-nums">{total}</DataTable.Cell>
						</DataTable.Row>
					))}
				</DataTable.Body>
			</DataTable.Table>
			<Cards>The cards view the app supplies below md.</Cards>
		</DataTable>
	);
};

const Line = ({ code, item, total }: { code: string; item: string; total: string }) => (
	<DataTable.Group.Line>
		<DataTable.Cell>
			<span className="font-semibold">{code}</span>
		</DataTable.Cell>
		<DataTable.Cell>{item}</DataTable.Cell>
		<DataTable.Cell />
		<DataTable.Cell>
			<span className="tabular-nums">{total}</span>
		</DataTable.Cell>
	</DataTable.Group.Line>
);

const GroupHead = ({ code, date, total }: { code: string; date: string; total: string }) => (
	<DataTable.Group.Head aria-label={`Group ${code}`}>
		<DataTable.Cell>
			<span className="font-semibold">{code}</span>
		</DataTable.Cell>
		<DataTable.Cell>
			<span className="text-muted-foreground">3 items</span>
		</DataTable.Cell>
		<DataTable.Cell>{date}</DataTable.Cell>
		<DataTable.Cell className="text-right font-semibold tabular-nums">{total}</DataTable.Cell>
	</DataTable.Group.Head>
);

const Groups = () => (
	<DataTable columns={columns}>
		<DataTable.Table>
			<DataTable.Head top="md:static" />
			<DataTable.Footer totals={totals} bottom="md:static" />
			<DataTable.Body>
				<DataTable.Group>
					<GroupHead code="V-1" date="12 Nov 2026" total="475 000 Ar" />
					<DataTable.Group.Lines>
						<Line code="A-1" item="Desk lamp" total="120 000 Ar" />
						<Line code="A-2" item="Phone case" total="45 000 Ar" />
						<Line code="A-3" item="Sports shoes" total="310 000 Ar" />
					</DataTable.Group.Lines>
				</DataTable.Group>
				<DataTable.Group>
					<GroupHead code="V-2" date="18 Nov 2026" total="1 005 000 Ar" />
					<DataTable.Group.Lines>
						<Line code="A-4" item="Standing desk" total="1 005 000 Ar" />
						<DataTable.Group.Foot>
							<DataTable.Cell>
								<button
									type="button"
									className="relative z-4 inline-flex h-8 items-center gap-1.5 rounded-lg bg-background px-2 text-[13px] font-medium whitespace-nowrap outline-none hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring/50"
								>
									Show 2 more
								</button>
							</DataTable.Cell>
							<DataTable.Cell />
							<DataTable.Cell />
							<DataTable.Cell />
						</DataTable.Group.Foot>
					</DataTable.Group.Lines>
				</DataTable.Group>
				<DataTable.Group open={false}>
					<GroupHead code="V-3" date="20 Nov 2026" total="0 Ar" />
					<DataTable.Group.Lines>
						<Line code="A-5" item="Hidden while folded" total="0 Ar" />
					</DataTable.Group.Lines>
				</DataTable.Group>
			</DataTable.Body>
		</DataTable.Table>
		<Cards>The cards view the app supplies below md.</Cards>
	</DataTable>
);

const Empty = () => (
	<DataTable columns={columns}>
		<DataTable.Table>
			<DataTable.Head top="md:static" />
			<DataTable.Footer totals={new Map()} bottom="md:static" />
			<DataTable.Body>
				<DataTable.Empty>
					<p className="py-12 text-center text-sm text-muted-foreground">Nothing matches these filters.</p>
				</DataTable.Empty>
			</DataTable.Body>
		</DataTable.Table>
		<Cards>The cards view the app supplies below md.</Cards>
	</DataTable>
);

const SkeletonRow = () => (
	<DataTable.Row>
		<DataTable.Cell>
			<BoneLine size="sm" width="w-12" />
		</DataTable.Cell>
		<DataTable.Cell>
			<BoneLine size="sm" width="w-32" />
		</DataTable.Cell>
		<DataTable.Cell>
			<BoneLine size="sm" width="w-16" />
		</DataTable.Cell>
		<DataTable.Cell>
			<BonePill width="w-16" />
		</DataTable.Cell>
	</DataTable.Row>
);

const SkeletonLine = () => (
	<DataTable.Group.Line>
		<DataTable.Cell>
			<BoneLine size="sm" width="w-9" />
		</DataTable.Cell>
		<DataTable.Cell>
			<BoneLine size="sm" width="w-32" />
		</DataTable.Cell>
		<DataTable.Cell />
		<DataTable.Cell>
			<BoneLine size="sm" width="w-16" />
		</DataTable.Cell>
	</DataTable.Group.Line>
);

const Loading = () => (
	<DataTable.Skeleton columns={columns} label="Loading…">
		<SkeletonRow />
		<SkeletonRow />
		<DataTable.Group>
			<DataTable.Group.Head>
				<DataTable.Cell>
					<BoneLine size="sm" width="w-9" />
				</DataTable.Cell>
				<DataTable.Cell>
					<BoneLine size="sm" width="w-20" />
				</DataTable.Cell>
				<DataTable.Cell>
					<BoneLine size="sm" width="w-16" />
				</DataTable.Cell>
				<DataTable.Cell>
					<BoneLine size="sm" width="w-16" />
				</DataTable.Cell>
			</DataTable.Group.Head>
			<DataTable.Group.Lines>
				<SkeletonLine />
				<SkeletonLine />
				<SkeletonLine />
			</DataTable.Group.Lines>
		</DataTable.Group>
	</DataTable.Skeleton>
);

// The item column has no width: it takes what the others leave. Rows are 56 px; the arrows, Home and End move between cells.
const fluidColumns: DataTableColumn[] = columns.map((column) =>
	column.id === 'item' ? { ...column, width: undefined } : column,
);

const FluidGrid = () => (
	<DataTable columns={fluidColumns} rowHeight={56} navigation="grid">
		<DataTable.Table aria-label="Orders">
			<DataTable.Head top="md:static" />
			<DataTable.Body>
				{rows.map(([id, item, date, total]) => (
					<DataTable.Row key={id}>
						<DataTable.Cell>{id}</DataTable.Cell>
						<DataTable.Cell>{item}</DataTable.Cell>
						<DataTable.Cell>{date}</DataTable.Cell>
						<DataTable.Cell className="text-right tabular-nums">{total}</DataTable.Cell>
					</DataTable.Row>
				))}
			</DataTable.Body>
		</DataTable.Table>
		<Cards>The cards view the app supplies below md.</Cards>
	</DataTable>
);

// Only with ?fixtures. A selectable list: "select all" is the `lead` of the first column.
const codes = Array.from({ length: 6 }, (_, i) => `B-${i + 1}`);
const box = 'size-4 shrink-0 accent-primary';

const Selectable = () => {
	const [picked, setPicked] = useState<ReadonlySet<string>>(new Set(['B-2', 'B-3']));
	const [sorting, setSorting] = useState<DataTableSorting>(null);
	const toggle = (code: string) =>
		setPicked((now) => new Set(now.has(code) ? [...now].filter((c) => c !== code) : [...now, code]));
	const selectable = fluidColumns.map((column, i) =>
		i === 0
			? {
					...column,
					lead: (
						<input
							type="checkbox"
							aria-label="Select all orders"
							className={box}
							checked={picked.size === codes.length}
							ref={(el) => {
								if (el) {
									el.indeterminate = picked.size > 0 && picked.size < codes.length;
								}
							}}
							onChange={(e) => setPicked(new Set(e.target.checked ? codes : []))}
						/>
					),
				}
			: column,
	);
	return (
		<div data-demo="selectable">
			<DataTable columns={selectable} sorting={sorting} onSorting={setSorting}>
				<DataTable.Table>
					<DataTable.Head data-testid="orders-head" />
					<DataTable.Footer totals={new Map([['id', `${picked.size} selected`]])} />
					<DataTable.Body data-testid="orders-rows">
						{codes.map((code) => (
							<DataTable.Row key={code}>
								<DataTable.Cell>
									<label className="flex items-center gap-2 font-semibold">
										<input
											type="checkbox"
											aria-label={`Select ${code}`}
											className={box}
											checked={picked.has(code)}
											onChange={() => toggle(code)}
										/>
										{code}
									</label>
								</DataTable.Cell>
								<DataTable.Cell>Desk lamp</DataTable.Cell>
								<DataTable.Cell>12 Nov 2026</DataTable.Cell>
								<DataTable.Cell className="text-right tabular-nums">120 000 Ar</DataTable.Cell>
							</DataTable.Row>
						))}
					</DataTable.Body>
				</DataTable.Table>
				<Cards>The cards view the app supplies below md.</Cards>
			</DataTable>
		</div>
	);
};

const SelectableLoading = () => (
	<DataTable.Skeleton
		columns={fluidColumns.map((column, i) => (i === 0 ? { ...column, lead: true } : column))}
		totals={false}
		className="min-h-0"
	>
		<SkeletonRow />
		<SkeletonRow />
	</DataTable.Skeleton>
);

const States = () => (
	<main className="mx-auto max-w-6xl p-6">
		<h1 className="mb-6 text-xl font-semibold">DataTable</h1>
		<Section title="Rows: sortable headers (Total descending), pinned first column, totals row">
			<Plain />
		</Section>
		<Section title="Groups: a head row and its lines in an inset; a closing foot; a folded group">
			<Groups />
		</Section>
		<Section title="Fluid column (no width), 56 px rows, keyboard grid (Tab in, then arrows / Home / End)">
			<FluidGrid />
		</Section>
		<Section title="Empty">
			<Empty />
		</Section>
		<Section title="DataTable.Skeleton: the real frame and columns, rows and a group of bones">
			<Loading />
			<div className="rounded-card border bg-card p-4 text-sm md:hidden">The app's card skeletons below md.</div>
		</Section>
		{/* Only with ?fixtures: the visual baselines of this page stay as they are. */}
		{new URLSearchParams(location.search).has('fixtures') && (
			<>
				<Section title="Selection: a select-all checkbox as the column's lead">
					<Selectable />
				</Section>
				<Section title="Its skeleton: totals={false}, a bone for the lead, className">
					<SelectableLoading />
				</Section>
			</>
		)}
	</main>
);

// `?fixtures=<demo>`: one long table alone, for table-scroll.spec.ts.
const DataTablePage = () => {
	const demo = new URLSearchParams(location.search).get('fixtures');
	return isTableScrollDemo(demo) ? <TableScrollDemo demo={demo} /> : <States />;
};

export default DataTablePage;
