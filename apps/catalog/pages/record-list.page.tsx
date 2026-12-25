import { Button } from '@radandevist/radan-ui/button';
import { DataTable, type DataTableColumn } from '@radandevist/radan-ui/data-table';
import { RecordList } from '@radandevist/radan-ui/record-list';
import { ResponsiveMenu } from '@radandevist/radan-ui/responsive-menu';
import { useState } from 'react';

// A catalog page: the phone list in each of its states (pressable, static, long title, no status, no details, French text
// 30 % longer than the usual one, skeleton), then inside `DataTable.Cards` (below md; from md the table shows instead).
const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
	<section className="mb-8 max-w-md">
		<h2 className="mb-3 text-sm font-semibold text-muted-foreground">{title}</h2>
		{children}
	</section>
);

// The status pill is the app's: the list only keeps it whole.
const tones = {
	success: 'bg-status-success/15 text-status-success',
	warning: 'bg-status-warning/15 text-status-warning',
	info: 'bg-chart-1/15 text-chart-1',
};
const Pill = ({ tone, children }: { tone: keyof typeof tones; children: string }) => (
	<span className={`rounded-full px-2.5 py-1 text-xs leading-4 font-medium whitespace-nowrap ${tones[tone]}`}>
		{children}
	</span>
);

const sales = [
	{
		code: 'V-118',
		item: 'Cactus dansant',
		who: 'Hery',
		total: '25 000 Ar',
		date: '14/12',
		status: 'Payée',
		tone: 'success',
	},
	{
		code: 'V-117',
		item: 'Lampe Royalstar M4',
		who: 'Fanja',
		total: '95 000 Ar',
		date: '13/12',
		status: 'Acompte',
		tone: 'warning',
	},
	{
		code: 'V-116',
		item: 'Sac de voyage',
		who: 'Tiana',
		total: '65 000 Ar',
		date: '12/12',
		status: 'Réservée',
		tone: 'info',
	},
	{
		code: 'V-115',
		item: 'Cactus dansant',
		who: 'Mamy',
		total: '30 000 Ar',
		date: '11/12',
		status: 'Payée',
		tone: 'success',
	},
] as const;

const Sale = ({ sale, onPress }: { sale: (typeof sales)[number]; onPress?: () => void }) => (
	<RecordList.Item onPress={onPress}>
		<RecordList.Title>
			{sale.code} · {sale.item}
		</RecordList.Title>
		<RecordList.Status>
			<Pill tone={sale.tone}>{sale.status}</Pill>
		</RecordList.Status>
		<RecordList.Details>
			{sale.who} · {sale.total} · {sale.date}
		</RecordList.Details>
	</RecordList.Item>
);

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

const columns: DataTableColumn[] = [
	{ id: 'code', width: 120, icon: Hash, label: 'Réf.' },
	{ id: 'item', width: 240, icon: Package, label: 'Article' },
	{ id: 'who', width: 140, icon: Package, label: 'Client' },
	{ id: 'total', width: 140, icon: Package, label: 'Total' },
];

const Pressable = () => {
	const [opened, setOpened] = useState('aucune');
	return (
		<>
			<RecordList>
				{sales.map((sale) => (
					<Sale key={sale.code} sale={sale} onPress={() => setOpened(sale.code)} />
				))}
			</RecordList>
			<p className="mt-2 text-xs text-muted-foreground">Vente ouverte : {opened}</p>
		</>
	);
};

// Only with ?fixtures. A checkbox before the row, a menu after it: both beside the row's button, never in it.
const Beside = ({ onPress }: { onPress?: (code: string) => void }) => {
	const [picked, setPicked] = useState<readonly string[]>(['V-117']);
	const toggle = (code: string) =>
		setPicked((now) => (now.includes(code) ? now.filter((c) => c !== code) : [...now, code]));
	return (
		<RecordList>
			{sales.slice(0, 3).map((sale) => (
				<RecordList.Item key={sale.code} onPress={onPress && (() => onPress(sale.code))}>
					<RecordList.Lead>
						<input
							type="checkbox"
							aria-label={`Sélectionner ${sale.code}`}
							className="size-4 accent-primary"
							checked={picked.includes(sale.code)}
							onChange={() => toggle(sale.code)}
						/>
					</RecordList.Lead>
					<RecordList.Title>
						{sale.code} · {sale.item}
					</RecordList.Title>
					<RecordList.Status>
						<Pill tone={sale.tone}>{sale.status}</Pill>
					</RecordList.Status>
					<RecordList.Details>
						{sale.who} · {sale.total} · {sale.date}
					</RecordList.Details>
					<RecordList.Action>
						<ResponsiveMenu value="" onChange={() => {}} align="end">
							<ResponsiveMenu.Trigger
								render={<Button variant="ghost" size="icon-sm" accessibilityLabel={`Actions de ${sale.code}`} />}
							>
								…
							</ResponsiveMenu.Trigger>
							<ResponsiveMenu.Content title={`Actions de ${sale.code}`}>
								<ResponsiveMenu.Title />
								<ResponsiveMenu.Option value="cancel">
									<ResponsiveMenu.Option.Label>Annuler la vente</ResponsiveMenu.Option.Label>
								</ResponsiveMenu.Option>
							</ResponsiveMenu.Content>
						</ResponsiveMenu>
					</RecordList.Action>
				</RecordList.Item>
			))}
		</RecordList>
	);
};

const BesideSections = () => {
	const [opened, setOpened] = useState('aucune');
	return (
		<>
			<Section title="Lead and Action beside a pressable row">
				<div data-demo="beside">
					<Beside onPress={setOpened} />
				</div>
				<p className="mt-2 text-xs text-muted-foreground">Vente choisie : {opened}</p>
			</Section>
			<Section title="Lead and Action beside a static row">
				<Beside />
			</Section>
			<Section title="Their skeletons">
				<RecordList.Skeleton>
					{['w-2/3', 'w-1/2', 'w-3/4'].map((width) => (
						<RecordList.Item.Skeleton key={width}>
							<RecordList.Lead.Skeleton />
							<RecordList.Title.Skeleton width={width} />
							<RecordList.Status.Skeleton />
							<RecordList.Details.Skeleton />
							<RecordList.Action.Skeleton />
						</RecordList.Item.Skeleton>
					))}
				</RecordList.Skeleton>
			</Section>
		</>
	);
};

const RecordListPage = () => (
	<main className="mx-auto max-w-3xl p-6">
		<h1 className="mb-6 text-xl font-semibold">RecordList</h1>
		<Section title="Pressable rows (onPress): the whole row is one button">
			<Pressable />
		</Section>
		<Section title="Static rows (no onPress)">
			<RecordList>
				{sales.slice(0, 2).map((sale) => (
					<Sale key={sale.code} sale={sale} />
				))}
			</RecordList>
		</Section>
		<Section title="Edge cases: long title, no status, no details, title only, long details (two lines, then cut)">
			<RecordList>
				<RecordList.Item onPress={() => {}}>
					<RecordList.Title>
						V-119 · Ensemble de rangement pour câbles et chargeurs avec pochette de voyage
					</RecordList.Title>
					<RecordList.Status>
						<Pill tone="warning">Acompte</Pill>
					</RecordList.Status>
					<RecordList.Details>Randrianasolo Fanomezantsoa · 1 250 000 Ar · 14/12</RecordList.Details>
				</RecordList.Item>
				<RecordList.Item onPress={() => {}}>
					<RecordList.Title>V-120 · Sac de voyage (sans statut)</RecordList.Title>
					<RecordList.Details>Tiana · 65 000 Ar · 12/12</RecordList.Details>
				</RecordList.Item>
				<RecordList.Item onPress={() => {}}>
					<RecordList.Title>V-121 · Cactus dansant (sans détails)</RecordList.Title>
					<RecordList.Status>
						<Pill tone="success">Payée</Pill>
					</RecordList.Status>
				</RecordList.Item>
				<RecordList.Item onPress={() => {}}>
					<RecordList.Title>V-122 · Titre seul</RecordList.Title>
				</RecordList.Item>
				<RecordList.Item onPress={() => {}}>
					<RecordList.Title>V-123 · Lampe Royalstar M4</RecordList.Title>
					<RecordList.Status>
						<Pill tone="info">Réservée</Pill>
					</RecordList.Status>
					<RecordList.Details>
						Fanja · 95 000 Ar · 13/12 · livraison prévue la semaine prochaine à Antananarivo, à confirmer avec la
						cliente avant l'envoi du colis
					</RecordList.Details>
				</RecordList.Item>
			</RecordList>
		</Section>
		<Section title="French text 30 % longer: statuses stay whole, titles are cut">
			<RecordList>
				<RecordList.Item onPress={() => {}}>
					<RecordList.Title>V-124 · Lampe Royalstar M4 rechargeable</RecordList.Title>
					<RecordList.Status>
						<Pill tone="warning">Acompte reçu</Pill>
					</RecordList.Status>
					<RecordList.Details>Fanja Rakotoarisoa · 95 000 Ar · 13 décembre</RecordList.Details>
				</RecordList.Item>
				<RecordList.Item onPress={() => {}}>
					<RecordList.Title>V-125 · Sac de voyage imperméable</RecordList.Title>
					<RecordList.Status>
						<Pill tone="info">Réservée jusqu'à vendredi</Pill>
					</RecordList.Status>
					<RecordList.Details>Tiana Razafindrabe · 65 000 Ar · 12 décembre</RecordList.Details>
				</RecordList.Item>
			</RecordList>
		</Section>
		<Section title="Skeleton">
			<RecordList.Skeleton>
				{['w-2/3', 'w-1/2', 'w-3/4'].map((width) => (
					<RecordList.Item.Skeleton key={width}>
						<RecordList.Title.Skeleton width={width} />
						<RecordList.Status.Skeleton />
						<RecordList.Details.Skeleton />
					</RecordList.Item.Skeleton>
				))}
			</RecordList.Skeleton>
		</Section>
		<Section title="Inside DataTable.Cards: the table from md, this list below md (resize under 768 px)">
			<DataTable columns={columns}>
				<DataTable.Table>
					<DataTable.Head top="md:static" />
					<DataTable.Body>
						{sales.map((sale) => (
							<DataTable.Row key={sale.code}>
								<DataTable.Cell>{sale.code}</DataTable.Cell>
								<DataTable.Cell>{sale.item}</DataTable.Cell>
								<DataTable.Cell>{sale.who}</DataTable.Cell>
								<DataTable.Cell>{sale.total}</DataTable.Cell>
							</DataTable.Row>
						))}
					</DataTable.Body>
				</DataTable.Table>
				<DataTable.Cards>
					<RecordList>
						{sales.map((sale) => (
							<Sale key={sale.code} sale={sale} onPress={() => {}} />
						))}
					</RecordList>
				</DataTable.Cards>
			</DataTable>
		</Section>
		{/* Only with ?fixtures: the visual baselines of this page stay as they are. */}
		{new URLSearchParams(location.search).has('fixtures') && <BesideSections />}
	</main>
);

export default RecordListPage;
