import { AppShell } from '@radandevist/radan-ui/app-shell';
import { BoneRegion } from '@radandevist/radan-ui/bone-region';
import { BoneText } from '@radandevist/radan-ui/bone-text';
import { BoneTextLine } from '@radandevist/radan-ui/bone-text-line';
import { DataTable, type DataTableColumn } from '@radandevist/radan-ui/data-table';
import { PhoneTopBar } from '@radandevist/radan-ui/phone-top-bar';
import { Sheet } from '@radandevist/radan-ui/sheet';
import { type ReactNode, useState } from 'react';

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
const LONG = 'Deliveries waiting for a second signature';
const groups = [
	{
		title: 'Orders',
		items: [
			{ to: 'all', label: 'All orders', count: 128, active: true },
			{ to: 'check', label: 'To check', count: 3 },
			{ to: 'signature', label: LONG, count: 1204 },
		],
	},
	{
		title: 'Follow-up after the delivery',
		items: [
			{ to: 'late', label: 'Late', count: 0 },
			{ to: 'archive', label: 'Archive' },
		],
	},
];
const sections = [
	{ to: 'home', label: 'Home', icon: paths.home },
	{ to: 'orders', label: 'Orders, 3 to check', icon: paths.box, active: true, badge: 3 },
	{ to: 'deliveries', label: 'Deliveries', icon: paths.truck },
	{ to: 'settings', label: 'Settings', icon: paths.cog },
];

const Rail = ({ className }: { className?: string }) => (
	<AppShell.Rail aria-label="Sections" className={className}>
		<AppShell.Rail.Home aria-label="Example app" href="#home">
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
		{onToggle && <AppShell.PanelToggle aria-label="Side panel" onClick={onToggle} />}
		<PhoneTopBar.Title path="/orders" fallback="All orders" pageName="Orders" />
		<PhoneTopBar.Actions>
			<span className="flex size-9 items-center justify-center rounded-full bg-secondary text-xs">AB</span>
		</PhoneTopBar.Actions>
	</AppShell.TopBar>
);

const Text = ({ lines = 3 }: { lines?: number }) => (
	<>
		<h1 className="mb-4 text-2xl font-semibold">All orders</h1>
		{Array.from({ length: lines }, (_, i) => (
			<p key={i} className="mb-3 text-sm text-muted-foreground">
				Line {i + 1} of the page. The page scrolls, the rail, the panel and the bar stay.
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

/** One full-screen frame, as an app has it. Until the library has a phone drawer, the app opens its own: here a sheet. */
const Full = ({ closed = false, children }: { closed?: boolean; children: ReactNode }) => {
	const [open, setOpen] = useState(!closed);
	const [menu, setMenu] = useState(false);
	return (
		<AppShell panelOpen={open}>
			<Rail />
			<AppShell.Panel aria-label="Orders">
				<Links />
			</AppShell.Panel>
			<AppShell.Body>
				<Bar onToggle={() => setOpen(!open)}>
					<PhoneTopBar.Menu label="Open navigation" onPress={() => setMenu(true)} expanded={menu} />
				</Bar>
				<AppShell.Main className="p-5">{children}</AppShell.Main>
			</AppShell.Body>
			<Sheet open={menu} onOpenChange={setMenu}>
				<Sheet.Content title="Navigation">
					<Links />
				</Sheet.Content>
			</Sheet>
		</AppShell>
	);
};

/**
 * A frame that breaks the rule on purpose: `md:max-lg:hidden`, the panel waits for 1024 px and nothing opens it below;
 * `h-[100px] overflow-hidden`, its last entries are cut off. Its page links to the same places, as an overview does.
 */
const Broken = ({ panel }: { panel: string }) => (
	<AppShell>
		<Rail />
		<AppShell.Panel aria-label="Orders" className={panel}>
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
		<AppShell.Panel aria-label="Orders">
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
