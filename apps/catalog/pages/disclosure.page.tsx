import { Callout } from '@radandevist/radan-ui/callout';
import { Disclosure } from '@radandevist/radan-ui/disclosure';

import { Glyph, Section, icons } from './estimation-v3.demo';

// A catalog page: the estimation sheet v3's four fold rows with the mockup's French texts (fiche2.html, fiche2-large.html),
// one open, a heading that does not fold, cut texts, and the skeleton beside the real rows (same heights).
const photo = (
	<Glyph
		d={[
			'M15 8h.01',
			'M3 6a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v12a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3v-12z',
			'M3 16l5 -5c.928 -.893 2.072 -.893 3 0l5 5',
			'M14 14l1 -1c.928 -.893 2.072 -.893 3 0l3 3',
		]}
	/>
);
const box = (
	<Glyph
		d={[
			'M12 3l8 4.5l0 9l-8 4.5l-8 -4.5l0 -9l8 -4.5',
			'M12 12l8 -4.5',
			'M12 12l0 9',
			'M12 12l-8 -4.5',
			'M16 5.25l-8 4.5',
		]}
	/>
);
const scale = (
	<Glyph
		d={[
			'M7 20l10 0',
			'M6 6l6 -1l6 1',
			'M12 3l0 17',
			'M9 12l-3 -6l-3 6a3 3 0 0 0 6 0',
			'M21 12l-3 -6l-3 6a3 3 0 0 0 6 0',
		]}
	/>
);

const warnings = [
	'7 coloris ; pris violet taro 3 niveaux',
	'¥7 = version simple grise, sans roulettes',
	'Aucune dimension écrite : taille à vérifier',
];

// The app's simple bordered block (inside a sheet, never the double-wall card).
const block = 'max-w-md rounded-card border border-border';

/** The sheet's four rows; `aiOpen` opens the IA fold. The details summary shows from md, as in the app. */
const SheetFolds = ({ aiOpen = false }: { aiOpen?: boolean }) => (
	<Disclosure.Group className={block}>
		<Disclosure>
			<Disclosure.Trigger>
				<Disclosure.Icon>{photo}</Disclosure.Icon>
				<Disclosure.Label>Captures</Disclosure.Label>
				<Disclosure.Meta>3 / 20</Disclosure.Meta>
			</Disclosure.Trigger>
			<Disclosure.Content>
				<p className="text-[13px] text-muted-foreground">Les 3 captures du produit</p>
			</Disclosure.Content>
		</Disclosure>
		<Disclosure defaultOpen={aiOpen}>
			<Disclosure.Trigger>
				<Disclosure.Icon>{icons.sparkles}</Disclosure.Icon>
				<Disclosure.Label>IA</Disclosure.Label>
				<Disclosure.Meta tone="warning">
					<Disclosure.Meta.Icon label="Attention :">{icons.alert}</Disclosure.Meta.Icon>3 à vérifier
				</Disclosure.Meta>
			</Disclosure.Trigger>
			<Disclosure.Content className="flex flex-col gap-3.5">
				{warnings.map((text) => (
					<Callout key={text} tone="warning">
						<Callout.Icon label="À vérifier :">{icons.alert}</Callout.Icon>
						<Callout.Text>{text}</Callout.Text>
					</Callout>
				))}
			</Disclosure.Content>
		</Disclosure>
		<Disclosure>
			<Disclosure.Trigger>
				<Disclosure.Icon>{box}</Disclosure.Icon>
				<Disclosure.Label>Détails du produit</Disclosure.Label>
				<Disclosure.Meta className="max-md:hidden">Sac de voyage pliable 3 niveaux · 0,8 kg · 16,8 ¥</Disclosure.Meta>
			</Disclosure.Trigger>
			<Disclosure.Content>
				<p className="text-[13px] text-muted-foreground">Les champs du produit</p>
			</Disclosure.Content>
		</Disclosure>
		<Disclosure>
			<Disclosure.Trigger>
				<Disclosure.Icon>{scale}</Disclosure.Icon>
				<Disclosure.Label>Prix concurrents</Disclosure.Label>
				<Disclosure.Meta>2 prix · dès 12 500 Ar</Disclosure.Meta>
			</Disclosure.Trigger>
			<Disclosure.Content>
				<p className="text-[13px] text-muted-foreground">Les prix relevés</p>
			</Disclosure.Content>
		</Disclosure>
	</Disclosure.Group>
);

const SheetFoldsSkeleton = () => (
	<Disclosure.Group.Skeleton label="Chargement…" className={block}>
		{[
			{ label: 'w-20', meta: 'w-10' },
			{ label: 'w-8', meta: 'w-20' },
			// The details summary shows from md, as in the real row.
			{ label: 'w-36', meta: 'w-40', className: 'max-md:hidden' },
			{ label: 'w-32', meta: 'w-36' },
		].map(({ label, meta, className }) => (
			<Disclosure.Skeleton key={label}>
				<Disclosure.Icon.Skeleton />
				<Disclosure.Label.Skeleton width={label} />
				<Disclosure.Meta.Skeleton width={meta} className={className} />
			</Disclosure.Skeleton>
		))}
	</Disclosure.Group.Skeleton>
);

const DisclosurePage = () => (
	<main className="mx-auto max-w-3xl p-6">
		<h1 className="mb-6 text-xl font-semibold">Disclosure</h1>
		<Section title="Estimation sheet v3: the four fold rows, folded (press one: Enter / Space)">
			<div data-demo="folds">
				<SheetFolds />
			</div>
		</Section>
		<Section title="IA open: the chevron turns, the content folds open below (Collapse)">
			<SheetFolds aiOpen />
		</Section>
		<Section title="A section that does not fold: Disclosure.Heading (the row's look, no chevron), content always open">
			<Disclosure open className={block}>
				<Disclosure.Heading>
					<Disclosure.Icon>{box}</Disclosure.Icon>
					<Disclosure.Label>Détails du produit</Disclosure.Label>
				</Disclosure.Heading>
				<Disclosure.Content>
					<p className="text-[13px] text-muted-foreground">Les champs du produit, saisis à la main</p>
				</Disclosure.Content>
			</Disclosure>
		</Section>
		<Section title="Short row: the meta is cut first, then the label">
			<Disclosure.Group className="max-w-64 rounded-card border border-border">
				<Disclosure>
					<Disclosure.Trigger>
						<Disclosure.Icon>{box}</Disclosure.Icon>
						<Disclosure.Label>Détails du produit</Disclosure.Label>
						<Disclosure.Meta>Sac de voyage pliable 3 niveaux, violet taro</Disclosure.Meta>
					</Disclosure.Trigger>
					<Disclosure.Content>-</Disclosure.Content>
				</Disclosure>
				<Disclosure>
					<Disclosure.Trigger>
						<Disclosure.Icon>{scale}</Disclosure.Icon>
						<Disclosure.Label>Prix relevés chez les concurrents du marché</Disclosure.Label>
					</Disclosure.Trigger>
					<Disclosure.Content>-</Disclosure.Content>
				</Disclosure>
			</Disclosure.Group>
		</Section>
		<Section title="Long label with a warning: the warning stays whole, the label is cut">
			<div data-demo="long-warning">
				<Disclosure.Group className={block}>
					<Disclosure>
						<Disclosure.Trigger>
							<Disclosure.Icon>{icons.sparkles}</Disclosure.Icon>
							<Disclosure.Label>Analyse par l'IA des captures du produit</Disclosure.Label>
							<Disclosure.Meta tone="warning">
								<Disclosure.Meta.Icon label="Attention :">{icons.alert}</Disclosure.Meta.Icon>3 à vérifier
							</Disclosure.Meta>
						</Disclosure.Trigger>
						<Disclosure.Content>-</Disclosure.Content>
					</Disclosure>
				</Disclosure.Group>
			</div>
		</Section>
		<Section title="Skeleton beside the real rows (same row heights)">
			<div className="grid grid-cols-[minmax(0,1fr)] gap-3.5 md:grid-cols-2">
				<div data-demo="real">
					<SheetFolds />
				</div>
				<div data-demo="skeleton">
					<SheetFoldsSkeleton />
				</div>
			</div>
		</Section>
	</main>
);

export default DisclosurePage;
