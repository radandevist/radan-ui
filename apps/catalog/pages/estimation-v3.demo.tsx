import { Callout } from '@radandevist/radan-ui/callout';
import { Card } from '@radandevist/radan-ui/card';
import { DataRow } from '@radandevist/radan-ui/data-row';
import { SplitBar } from '@radandevist/radan-ui/split-bar';

// Shared by the split-bar, data-row and callout pages (not a page itself: no `.page.tsx`): the ShopKartOS estimation
// sheet v3 blocks, with the mockup's French sample texts. Icons: Tabler outline paths (MIT), as the app passes them.
export const Glyph = ({ d }: { d: string[] }) => (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		{d.map((path) => (
			<path key={path} d={path} />
		))}
	</svg>
);

export const icons = {
	cart: (
		<Glyph
			d={[
				'M4 19a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',
				'M15 19a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',
				'M17 17h-11v-14h-2',
				'M6 5l14 1l-1 7h-13',
			]}
		/>
	),
	ship: (
		<Glyph
			d={[
				'M2 20a2.4 2.4 0 0 0 2 1a2.4 2.4 0 0 0 2 -1a2.4 2.4 0 0 1 2 -1a2.4 2.4 0 0 1 2 1a2.4 2.4 0 0 0 2 1a2.4 2.4 0 0 0 2 -1a2.4 2.4 0 0 1 2 -1a2.4 2.4 0 0 1 2 1a2.4 2.4 0 0 0 2 1a2.4 2.4 0 0 0 2 -1',
				'M4 18l-1 -5h18l-2 4',
				'M5 13v-6h8l4 6',
				'M7 7v-4h-1',
			]}
		/>
	),
	receipt: (
		<Glyph
			d={['M5 21v-16a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v16l-3 -2l-2 2l-2 -2l-2 2l-2 -2l-3 2m4 -14h6m-6 4h6m-2 4h2']}
		/>
	),
	wallet: (
		<Glyph
			d={[
				'M17 8v-3a1 1 0 0 0 -1 -1h-10a2 2 0 0 0 0 4h12a1 1 0 0 1 1 1v3m0 4v3a1 1 0 0 1 -1 1h-12a2 2 0 0 1 -2 -2v-12',
				'M20 12v4h-4a2 2 0 0 1 0 -4h4',
			]}
		/>
	),
	trendingUp: <Glyph d={['M3 17l6 -6l4 4l8 -8', 'M14 7l7 0l0 7']} />,
	alert: (
		<Glyph
			d={[
				'M12 9v4',
				'M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636 -2.87l-8.106 -13.536a1.914 1.914 0 0 0 -3.274 0z',
				'M12 16h.01',
			]}
		/>
	),
	info: <Glyph d={['M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0', 'M12 9h.01', 'M11 12h1v4h1']} />,
	sparkles: (
		<Glyph
			d={[
				'M16 18a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2zm0 -12a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2zm-7 12a6 6 0 0 1 6 -6a6 6 0 0 1 -6 -6a6 6 0 0 1 -6 6a6 6 0 0 1 6 6z',
			]}
		/>
	),
};

export const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
	<section className="mb-8">
		<h2 className="mb-3 text-sm font-semibold text-muted-foreground">{title}</h2>
		{children}
	</section>
);

/** The cost card: « Prix / pc arrivé à Tana », the big figure, the split bar, the three rows, the rate note. */
export const LandedCostCard = () => (
	<Card>
		<Card.Body>
			<p className="text-[13px] text-muted-foreground">Prix / pc arrivé à Tana</p>
			<p className="mt-1 mb-3 text-4xl font-semibold tracking-tight tabular-nums">
				40 729 <span className="text-lg text-muted-foreground">Ar</span>
			</p>
			<SplitBar label="Répartition du prix / pc" locale="fr" className="mb-2">
				<SplitBar.Segment value={11676} tone="chart-1">
					Achat
				</SplitBar.Segment>
				<SplitBar.Segment value={28318} tone="chart-2">
					Fret
				</SplitBar.Segment>
				<SplitBar.Segment value={735} tone="chart-3">
					Frais plateforme + carte
				</SplitBar.Segment>
			</SplitBar>
			<DataRow.List variant="plain">
				<DataRow>
					<DataRow.Label>
						<DataRow.Icon>{icons.cart}</DataRow.Icon>
						Achat
						<DataRow.Mark>
							<SplitBar.Legend tone="chart-1" />
						</DataRow.Mark>
					</DataRow.Label>
					<DataRow.Secondary>16,8 ¥</DataRow.Secondary>
					<DataRow.Value>11 676</DataRow.Value>
				</DataRow>
				<DataRow>
					<DataRow.Label>
						<DataRow.Icon>{icons.ship}</DataRow.Icon>
						Fret
						<DataRow.Mark>
							<SplitBar.Legend tone="chart-2" />
						</DataRow.Mark>
					</DataRow.Label>
					<DataRow.Secondary>0,8 kg</DataRow.Secondary>
					<DataRow.Value>28 318</DataRow.Value>
				</DataRow>
				<DataRow>
					<DataRow.Label title="Frais plateforme + carte">
						<DataRow.Icon>{icons.receipt}</DataRow.Icon>
						Frais plateforme + carte
						<DataRow.Mark>
							<SplitBar.Legend tone="chart-3" />
						</DataRow.Mark>
					</DataRow.Label>
					<DataRow.Value>735</DataRow.Value>
				</DataRow>
			</DataRow.List>
			<p className="mt-1.5 text-xs text-muted-foreground">1 ¥ = 695 Ar aujourd'hui</p>
		</Card.Body>
	</Card>
);

/** The quantity card: « À investir pour 2 pc » and « Gain si tout est vendu », divided, 20 px values. */
export const InvestCard = () => (
	<Card>
		<Card.Body className="py-1">
			<DataRow.List>
				<DataRow>
					<DataRow.Label>
						<DataRow.Icon>{icons.wallet}</DataRow.Icon>
						À investir pour <b className="text-foreground">2</b> pc
					</DataRow.Label>
					<DataRow.Value className="text-xl">81 458</DataRow.Value>
				</DataRow>
				<DataRow>
					<DataRow.Label>
						<DataRow.Icon>{icons.trendingUp}</DataRow.Icon>
						Gain si tout est vendu
					</DataRow.Label>
					<DataRow.Value className="text-xl text-status-success">+81 542</DataRow.Value>
				</DataRow>
			</DataRow.List>
		</Card.Body>
	</Card>
);

const warnings = [
	'7 coloris ; pris violet taro 3 niveaux',
	'¥7 = version simple grise, sans roulettes',
	'Aucune dimension écrite : taille à vérifier',
];

/** The AI card's « à vérifier » points. */
export const AiWarningsCard = () => (
	<Card>
		<Card.Header>
			<Card.Header.Heading>
				<Card.Header.Icon>{icons.sparkles}</Card.Header.Icon>
				<Card.Header.Label>Rempli par l'IA · 3 captures</Card.Header.Label>
			</Card.Header.Heading>
		</Card.Header>
		<Card.Body className="flex flex-col gap-3.5">
			{warnings.map((text) => (
				<Callout key={text} tone="warning">
					<Callout.Icon label="À vérifier :">{icons.alert}</Callout.Icon>
					<Callout.Text>{text}</Callout.Text>
				</Callout>
			))}
		</Card.Body>
	</Card>
);
