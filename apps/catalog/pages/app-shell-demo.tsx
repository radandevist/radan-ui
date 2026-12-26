import { AppShell } from '@radandevist/radan-ui/app-shell';
import { BoneRegion } from '@radandevist/radan-ui/bone-region';
import { BoneText } from '@radandevist/radan-ui/bone-text';
import { BoneTextLine } from '@radandevist/radan-ui/bone-text-line';
import { DataTable, type DataTableColumn } from '@radandevist/radan-ui/data-table';
import { PhoneTopBar } from '@radandevist/radan-ui/phone-top-bar';
import { Slider } from '@radandevist/radan-ui/slider';
import { type ReactNode, useState } from 'react';

declare global {
	interface Window {
		closes?: number;
	}
}

const Icon = ({ d }: { d: string }) => (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={2}
		strokeLinecap="round"
		strokeLinejoin="round"
		aria-hidden
	>
		<path d={d} />
	</svg>
);
const paths = {
	home: 'M5 12h-2l9-9l9 9h-2M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7',
	box: 'M12 3l8 4.5v9l-8 4.5l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12l-8-4.5',
	truck:
		'M5 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0M15 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0M5 17H3V6h10v11H9M15 17h-2M13 9h5l3 4v4h-2',
	cog: 'M12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6M12 3v3M12 18v3M3 12h3M18 12h3',
};
/** `?lang=fr` draws the demo in French, for screenshots of an app in French; the tests read the English. */
const t = (en: string, fr: string) => (new URLSearchParams(location.search).get('lang') === 'fr' ? fr : en);
const LONG = t('Deliveries waiting for a second signature', 'Livraisons en attente de deuxième signature');
const groups = [
	{
		title: t('Orders', 'Commandes'),
		items: [
			{ to: 'all', label: t('All orders', 'Toutes les commandes'), count: 128, active: true },
			{ to: 'check', label: t('To check', 'À vérifier'), count: 3 },
			{ to: 'signature', label: LONG, count: 1204 },
		],
	},
	{
		title: t('Follow-up after the delivery', 'Suivi après la livraison'),
		items: [
			{ to: 'late', label: t('Late', 'En retard'), count: 0 },
			{ to: 'archive', label: t('Archive', 'Archives') },
		],
	},
];
const sections = [
	{ to: 'home', label: t('Home', 'Accueil'), icon: paths.home },
	{ to: 'orders', label: t('Orders, 3 to check', 'Commandes, 3 à vérifier'), icon: paths.box, active: true, badge: 3 },
	{ to: 'deliveries', label: t('Deliveries', 'Livraisons'), icon: paths.truck },
	{ to: 'settings', label: t('Settings', 'Réglages'), icon: paths.cog },
];

const Rail = ({ className }: { className?: string }) => (
	<AppShell.Rail aria-label={t('Sections', 'Rubriques')} className={className}>
		<AppShell.Rail.Home aria-label={t('Example app', 'Application d’exemple')} href="#home">
			E
		</AppShell.Rail.Home>
		{sections.map(({ to, label, icon, active, badge }) => (
			<AppShell.Rail.Item key={to} aria-label={label} href={`#${to}`} active={active}>
				<Icon d={icon} />
				{badge && <AppShell.Rail.Badge>{badge}</AppShell.Rail.Badge>}
			</AppShell.Rail.Item>
		))}
	</AppShell.Rail>
);

const Links = () =>
	groups.map(({ title, items }) => (
		<AppShell.Panel.Group key={title}>
			<AppShell.Panel.Title>{title}</AppShell.Panel.Title>
			{items.map(({ to, label, count, active }) => (
				<AppShell.Panel.Item key={to} href={`#${to}`} active={active}>
					<Icon d={paths.box} />
					<span>{label}</span>
					{count !== undefined && <AppShell.Panel.Count>{count}</AppShell.Panel.Count>}
				</AppShell.Panel.Item>
			))}
		</AppShell.Panel.Group>
	));

const Bar = ({ onToggle, children }: { onToggle?: () => void; children?: ReactNode }) => (
	<AppShell.TopBar>
		{children}
		{onToggle && <AppShell.PanelToggle aria-label={t('Side panel', 'Panneau latéral')} onClick={onToggle} />}
		<PhoneTopBar.Title
			path="/orders"
			fallback={t('All orders', 'Toutes les commandes')}
			pageName={t('Orders', 'Commandes')}
		/>
		<PhoneTopBar.Actions>
			<span className="flex size-9 items-center justify-center rounded-full bg-secondary text-xs">AB</span>
		</PhoneTopBar.Actions>
	</AppShell.TopBar>
);

const Text = ({ lines = 3 }: { lines?: number }) => (
	<>
		<h1 className="mb-4 text-2xl font-semibold">{t('All orders', 'Toutes les commandes')}</h1>
		{Array.from({ length: lines }, (_, i) => (
			<p key={i} className="mb-3 text-sm text-muted-foreground">
				{t(
					`Line ${i + 1} of the page. The page scrolls, the rail, the panel and the bar stay.`,
					`Ligne ${i + 1} de la page. La page défile, le menu, le panneau et la barre restent.`,
				)}
			</p>
		))}
	</>
);

const Loading = ({ className, panelOpen }: { className?: string; panelOpen?: boolean }) => (
	<AppShell className={className} panelOpen={panelOpen}>
		<AppShell.Rail.Skeleton>
			<AppShell.Rail.Home.Skeleton />
			{sections.map(({ to }) => (
				<AppShell.Rail.Item.Skeleton key={to} />
			))}
		</AppShell.Rail.Skeleton>
		<AppShell.Panel.Skeleton>
			{groups.map(({ title, items }) => (
				<AppShell.Panel.Group.Skeleton key={title}>
					<AppShell.Panel.Title.Skeleton />
					{items.map(({ to }) => (
						<AppShell.Panel.Item.Skeleton key={to}>
							<AppShell.Panel.Count.Skeleton />
						</AppShell.Panel.Item.Skeleton>
					))}
				</AppShell.Panel.Group.Skeleton>
			))}
		</AppShell.Panel.Skeleton>
		<AppShell.Body>
			<AppShell.TopBar.Skeleton>
				<AppShell.PanelToggle.Skeleton />
				<BoneTextLine width="w-32" />
			</AppShell.TopBar.Skeleton>
			<AppShell.Main className="p-5">
				<BoneRegion label="Loading…">
					<BoneTextLine size="title" width="w-48" />
					<BoneText lines={3} />
				</BoneRegion>
			</AppShell.Main>
		</AppShell.Body>
	</AppShell>
);

const Dot = ({ className }: { className?: string }) => <svg viewBox="0 0 24 24" className={className} />;
const columns: DataTableColumn[] = ['Code', 'Item', 'Date', 'Total'].map((label) => ({
	id: label,
	width: 400,
	icon: Dot,
	label,
}));

/** A long table straight in `Main`, with nothing around it: the hardest case for a scroller. */
const Table = () => (
	<DataTable columns={columns}>
		<DataTable.Table>
			<DataTable.Head top="md:-top-5" />
			<DataTable.Body>
				{Array.from({ length: 60 }, (_, i) => (
					<DataTable.Row key={i}>
						{columns.map(({ id }) => (
							<DataTable.Cell key={id}>A-{i + 1}</DataTable.Cell>
						))}
					</DataTable.Row>
				))}
			</DataTable.Body>
		</DataTable.Table>
	</DataTable>
);

/** One full-screen frame, as an app has it, with its phone drawer. `edgeSwipe` off is a detail page. */
const Full = ({
	closed = false,
	edgeSwipe = true,
	children,
}: {
	closed?: boolean;
	edgeSwipe?: boolean;
	children: ReactNode;
}) => {
	const [open, setOpen] = useState(!closed);
	const [menu, setMenu] = useState(false);
	return (
		<AppShell panelOpen={open}>
			<Rail />
			<AppShell.Panel aria-label={t('Orders', 'Commandes')}>
				<Links />
			</AppShell.Panel>
			<AppShell.Body>
				<Bar onToggle={() => setOpen(!open)}>
					<PhoneTopBar.Menu
						label={t('Open navigation', 'Ouvrir la navigation')}
						onPress={() => setMenu(true)}
						expanded={menu}
					/>
				</Bar>
				<AppShell.Main className="p-5">{children}</AppShell.Main>
			</AppShell.Body>
			<AppShell.Drawer
				open={menu}
				onOpenChange={(next) => {
					window.closes = (window.closes ?? 0) + (next ? 0 : 1);
					setMenu(next);
				}}
				aria-label={t('Navigation', 'Navigation')}
				closeLabel={t('Close', 'Fermer')}
				edgeSwipe={edgeSwipe}
			>
				<Rail />
				<AppShell.Panel aria-label={t('Orders', 'Commandes')}>
					<Links />
				</AppShell.Panel>
			</AppShell.Drawer>
		</AppShell>
	);
};

/** What the edge swipe must leave alone: a box that scrolls sideways, a slider, a paragraph to select. */
const Guards = () => {
	const [alert, setAlert] = useState(false);
	return (
		<>
			<button
				type="button"
				data-testid="alert-open"
				className="mb-4 rounded border border-border px-3 py-2"
				onClick={() => setAlert(true)}
			>
				Delete
			</button>
			{alert && (
				<div role="alertdialog" aria-label="Delete?" className="fixed inset-x-10 top-40 z-50 bg-background p-4">
					Delete?
				</div>
			)}
			{/* Pulled left by the slider's own 16 px padding: its touch area then starts under the 24 px edge band. */}
			<div data-testid="library-slider" className="-ml-4 mb-4">
				<Slider accessibilityLabel="Volume" defaultValue={50}>
					<Slider.Track>
						<Slider.Range />
						<Slider.Thumb />
					</Slider.Track>
				</Slider>
			</div>

			<div data-testid="sideways" className="mb-4 h-16 overflow-x-auto rounded border border-border">
				<div className="w-[900px] p-2 text-sm">
					A wide strip that scrolls sideways, from the very edge of the window.
				</div>
			</div>
			<input data-testid="slider" type="range" className="mb-4 w-full" aria-label="Amount" />
			<p data-testid="selectable" className="mb-4 text-sm">
				A paragraph a finger can select.
			</p>
			<Text lines={60} />
		</>
	);
};

/**
 * A frame that breaks the rule on purpose: `md:max-lg:hidden`, the panel waits for 1024 px and nothing opens it below;
 * `h-[100px] overflow-hidden`, its last entries are cut off. Its page links to the same places, as an overview does.
 */
const Broken = ({ panel }: { panel: string }) => (
	<AppShell>
		<Rail />
		<AppShell.Panel aria-label={t('Orders', 'Commandes')} className={panel}>
			<Links />
		</AppShell.Panel>
		<AppShell.Body>
			<Bar />
			<AppShell.Main className="p-5">
				{groups
					.flatMap(({ items }) => items)
					.map(({ to, label }) => (
						<a key={to} href={`#${to}`} className="block underline">
							{label}
						</a>
					))}
			</AppShell.Main>
		</AppShell.Body>
	</AppShell>
);

const NoPanel = ({ className }: { className?: string }) => (
	<AppShell className={className}>
		<Rail />
		<AppShell.Body>
			<Bar />
			<AppShell.Main className="p-5">
				<Text />
			</AppShell.Main>
		</AppShell.Body>
	</AppShell>
);

const Still = ({ className, open }: { className?: string; open: boolean }) => (
	<AppShell className={className} panelOpen={open}>
		<Rail />
		<AppShell.Panel aria-label={t('Orders', 'Commandes')}>
			<Links />
		</AppShell.Panel>
		<AppShell.Body>
			<Bar onToggle={() => {}} />
			<AppShell.Main className="p-5">
				<Text />
			</AppShell.Main>
		</AppShell.Body>
	</AppShell>
);

const demos = new Map<string, ReactNode>([
	[
		'open',
		<Full key="open">
			<Text lines={60} />
		</Full>,
	],
	[
		'guards',
		<Full key="guards">
			<Guards />
		</Full>,
	],
	[
		'detail',
		<Full key="detail" edgeSwipe={false}>
			<Text lines={60} />
		</Full>,
	],
	[
		'closed',
		<Full key="closed" closed>
			<Text lines={60} />
		</Full>,
	],
	[
		'table',
		<Full key="table">
			<Table />
		</Full>,
	],
	[
		'fixed',
		<Full key="fixed">
			<div data-testid="fixed" className="fixed top-0 left-0 z-50 size-4 bg-primary" />
		</Full>,
	],
	['loading', <Loading key="loading" />],
	['no-panel', <NoPanel key="no-panel" />],
	['hole', <Broken key="hole" panel="md:max-lg:hidden" />],
	['cut', <Broken key="cut" panel="h-[100px] overflow-hidden" />],
]);
/** `?fixtures=<name>`: one full-screen frame alone, for app-shell.spec.ts. */
export const demoOf = (name: string | null) => demos.get(name ?? '');

export const states: { title: string; draw: (className: string) => ReactNode }[] = [
	{ title: 'Panel open, a long label, a badge and counts', draw: (c) => <Still className={c} open /> },
	{ title: 'Panel closed', draw: (c) => <Still className={c} open={false} /> },
	{ title: 'A page without a panel', draw: (c) => <NoPanel className={c} /> },
	{ title: 'Loading: the same boxes, no name and no link', draw: (c) => <Loading className={c} /> },
];
