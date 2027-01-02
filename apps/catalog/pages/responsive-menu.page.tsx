import { AlertDialog } from '@radandevist/radan-ui/alert-dialog';
import { BoneRegion } from '@radandevist/radan-ui/bone-region';
import { Button } from '@radandevist/radan-ui/button';
import { ResponsiveMenu } from '@radandevist/radan-ui/responsive-menu';
import { Sheet } from '@radandevist/radan-ui/sheet';
import type { ReactNode } from 'react';
import { useRef, useState } from 'react';

// A catalog page: the transport menu of the estimation sheet (icons, muted codes, a disabled option, separators), an
// action menu, and the option skeleton. Below md a sheet, from md a dropdown.
const Section = ({ title, children }: { title: string; children: ReactNode }) => (
	<section className="mb-8">
		<h2 className="mb-3 text-sm font-semibold text-muted-foreground">{title}</h2>
		{children}
	</section>
);

const Glyph = () => (
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
		<path d="M3 17l2 3h14l2-3M5 17V11l7-3 7 3v6M12 8V3" />
	</svg>
);

const options = [
	{ value: 'sea', label: 'Bateau', meta: 'SEA' },
	{ value: 'air', label: 'Avion standard', meta: 'AIR' },
	{ value: 'exp', label: 'Avion express', meta: 'EXP' },
	{ value: 'cosm', label: 'Avion cosmétique', meta: 'AIR COSM' },
];

const Transport = () => {
	const [value, setValue] = useState('sea');
	const current = [...options, { value: 'tbd', label: 'À confirmer' }].find((o) => o.value === value);
	return (
		<ResponsiveMenu value={value} onChange={setValue}>
			<ResponsiveMenu.Trigger render={<Button variant="outline" />}>
				<Glyph />
				{current?.label}
			</ResponsiveMenu.Trigger>
			<ResponsiveMenu.Content title="Transport" className="min-w-[max(220px,var(--anchor-width))]">
				<ResponsiveMenu.Title />
				<ResponsiveMenu.Subtitle>Le fret et le prix / pc se recalculent tout de suite.</ResponsiveMenu.Subtitle>
				<ResponsiveMenu.Heading>Transport</ResponsiveMenu.Heading>
				{options.map((o) => (
					<ResponsiveMenu.Option key={o.value} value={o.value}>
						<ResponsiveMenu.Option.Icon>
							<Glyph />
						</ResponsiveMenu.Option.Icon>
						<ResponsiveMenu.Option.Label>{o.label}</ResponsiveMenu.Option.Label>
						<ResponsiveMenu.Option.Meta>{o.meta}</ResponsiveMenu.Option.Meta>
					</ResponsiveMenu.Option>
				))}
				<ResponsiveMenu.Separator />
				<ResponsiveMenu.Option value="tbd">
					<ResponsiveMenu.Option.Icon>
						<Glyph />
					</ResponsiveMenu.Option.Icon>
					<ResponsiveMenu.Option.Label>À confirmer</ResponsiveMenu.Option.Label>
					<ResponsiveMenu.Option.Meta>TBD</ResponsiveMenu.Option.Meta>
				</ResponsiveMenu.Option>
				<ResponsiveMenu.Option value="blocked" disabled>
					<ResponsiveMenu.Option.Icon>
						<Glyph />
					</ResponsiveMenu.Option.Icon>
					<ResponsiveMenu.Option.Label>Interdit</ResponsiveMenu.Option.Label>
					<ResponsiveMenu.Option.Meta>Indisponible</ResponsiveMenu.Option.Meta>
				</ResponsiveMenu.Option>
			</ResponsiveMenu.Content>
		</ResponsiveMenu>
	);
};

const Actions = () => (
	<ResponsiveMenu value="" onChange={() => {}} align="end">
		<ResponsiveMenu.Trigger render={<Button variant="ghost" size="icon" accessibilityLabel="Actions" />}>
			…
		</ResponsiveMenu.Trigger>
		<ResponsiveMenu.Content title="Actions du colis">
			<ResponsiveMenu.Title />
			<ResponsiveMenu.Option value="measure">
				<ResponsiveMenu.Option.Icon>
					<Glyph />
				</ResponsiveMenu.Option.Icon>
				<ResponsiveMenu.Option.Label>Mesurer</ResponsiveMenu.Option.Label>
			</ResponsiveMenu.Option>
		</ResponsiveMenu.Content>
	</ResponsiveMenu>
);

const Pencil = () => (
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
		<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" />
	</svg>
);

const Bin = () => (
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
		<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
	</svg>
);

const Dots = ({ label }: { label: string }) => (
	<ResponsiveMenu.Trigger render={<Button variant="ghost" size="icon-sm" accessibilityLabel={label} />}>
		…
	</ResponsiveMenu.Trigger>
);

const log = (what: string) => () => {
	const out = document.querySelector('[data-testid=log]');
	if (out) {
		out.textContent = `${out.textContent ?? ''}${what};`;
	}
};

// Every kind of item: action, icon, description, meta, danger, link, disabled with a reason, a group, a separator.
const EveryKind = () => (
	<ResponsiveMenu align="start">
		<ResponsiveMenu.Trigger render={<Button variant="outline" />}>Every kind of item</ResponsiveMenu.Trigger>
		<ResponsiveMenu.Content title="Actions de Mia" className="min-w-64">
			<ResponsiveMenu.Title />
			<ResponsiveMenu.Group>
				<ResponsiveMenu.Heading>Compte</ResponsiveMenu.Heading>
				<ResponsiveMenu.Item onSelect={log('edit')} data-testid="item-edit" aria-label="Modifier Mia">
					<ResponsiveMenu.Item.Icon>
						<Pencil />
					</ResponsiveMenu.Item.Icon>
					<ResponsiveMenu.Item.Label>Modifier</ResponsiveMenu.Item.Label>
					<ResponsiveMenu.Item.Meta>Ctrl E</ResponsiveMenu.Item.Meta>
				</ResponsiveMenu.Item>
				<ResponsiveMenu.Item render={<a href="#profil" />} onSelect={log('link')}>
					<ResponsiveMenu.Item.Icon>
						<Glyph />
					</ResponsiveMenu.Item.Icon>
					<ResponsiveMenu.Item.Label>Ouvrir le profil</ResponsiveMenu.Item.Label>
				</ResponsiveMenu.Item>
				<ResponsiveMenu.Item>
					<ResponsiveMenu.Item.Label>
						Sans icône, une étiquette très longue qui passe à la ligne au lieu d’être coupée
					</ResponsiveMenu.Item.Label>
				</ResponsiveMenu.Item>
			</ResponsiveMenu.Group>
			<ResponsiveMenu.Separator />
			<ResponsiveMenu.Item disabled onSelect={log('nope')}>
				<ResponsiveMenu.Item.Icon>
					<Bin />
				</ResponsiveMenu.Item.Icon>
				<ResponsiveMenu.Item.Label>Retirer du rôle</ResponsiveMenu.Item.Label>
				<ResponsiveMenu.Item.Description>Rôle par défaut</ResponsiveMenu.Item.Description>
			</ResponsiveMenu.Item>
			<ResponsiveMenu.Item tone="danger" onSelect={log('delete')}>
				<ResponsiveMenu.Item.Icon>
					<Bin />
				</ResponsiveMenu.Item.Icon>
				<ResponsiveMenu.Item.Label>Supprimer</ResponsiveMenu.Item.Label>
			</ResponsiveMenu.Item>
		</ResponsiveMenu.Content>
	</ResponsiveMenu>
);

const Counted = ({ count }: { count: number }) => (
	<ResponsiveMenu>
		<ResponsiveMenu.Trigger render={<Button variant="outline" />}>{count} items</ResponsiveMenu.Trigger>
		<ResponsiveMenu.Content title={`${count} actions`}>
			<ResponsiveMenu.Title />
			{count === 0 && <ResponsiveMenu.Subtitle>Aucune action possible</ResponsiveMenu.Subtitle>}
			{Array.from({ length: count }, (_, i) => (
				<ResponsiveMenu.Item key={i} onSelect={log(`n${i + 1}`)}>
					<ResponsiveMenu.Item.Label>Personne {String(i + 1).padStart(3, '0')}</ResponsiveMenu.Item.Label>
				</ResponsiveMenu.Item>
			))}
		</ResponsiveMenu.Content>
	</ResponsiveMenu>
);

// A filter menu of boxes: the exclusive « All », one box per status, a « Clear » action and a language radio group.
// The parent is slow on purpose (a URL update takes 60 ms) and keeps its choice in the address (`?status=sent,paid`).
const statuses = ['draft', 'sent', 'paid'];
const Filters = () => {
	const [picked, setPicked] = useState<string[]>(
		() => new URLSearchParams(location.search).get('status')?.split(',').filter(Boolean) ?? [],
	);
	const latest = useRef(picked);
	const [language, setLanguage] = useState('fr');
	const [changes, setChanges] = useState(0);
	const change = (update: (now: string[]) => string[]) => {
		setTimeout(() => {
			latest.current = update(latest.current);
			const url = new URL(location.href);
			url.searchParams.set('status', latest.current.join(','));
			history.replaceState(null, '', url);
			setChanges((n) => n + 1);
			setPicked(latest.current);
		}, 60);
	};
	const toggle = (status: string) => () =>
		change((now) => (now.includes(status) ? now.filter((s) => s !== status) : [...now, status]));
	return (
		<div className="flex items-center gap-3">
			<ResponsiveMenu>
				<ResponsiveMenu.Trigger render={<Button variant="outline" />}>Statuts</ResponsiveMenu.Trigger>
				<ResponsiveMenu.Content title="Statuts">
					<ResponsiveMenu.Title />
					<ResponsiveMenu.Group>
						<ResponsiveMenu.Heading>Par statut</ResponsiveMenu.Heading>
						<ResponsiveMenu.CheckboxItem checked={picked.length === 0} onCheckedChange={() => change(() => [])}>
							<ResponsiveMenu.Item.Label>Tous les statuts</ResponsiveMenu.Item.Label>
						</ResponsiveMenu.CheckboxItem>
						{statuses.map((status) => (
							<ResponsiveMenu.CheckboxItem
								key={status}
								checked={picked.includes(status)}
								onCheckedChange={toggle(status)}
								data-testid={`status-${status}`}
							>
								<ResponsiveMenu.Item.Label>{status}</ResponsiveMenu.Item.Label>
							</ResponsiveMenu.CheckboxItem>
						))}
						<ResponsiveMenu.CheckboxItem checked={false} onCheckedChange={() => {}} disabled>
							<ResponsiveMenu.Item.Label>archived</ResponsiveMenu.Item.Label>
							<ResponsiveMenu.Item.Description>Réservé aux administrateurs</ResponsiveMenu.Item.Description>
						</ResponsiveMenu.CheckboxItem>
					</ResponsiveMenu.Group>
					<ResponsiveMenu.Separator />
					<ResponsiveMenu.Item onSelect={() => change(() => [])}>
						<ResponsiveMenu.Item.Label>Effacer</ResponsiveMenu.Item.Label>
					</ResponsiveMenu.Item>
					<ResponsiveMenu.Separator />
					<ResponsiveMenu.RadioGroup value={language} onValueChange={setLanguage} aria-label="Langue">
						<ResponsiveMenu.Option value="fr">
							<ResponsiveMenu.Option.Label>Français</ResponsiveMenu.Option.Label>
						</ResponsiveMenu.Option>
						<ResponsiveMenu.Option value="en">
							<ResponsiveMenu.Option.Label>English</ResponsiveMenu.Option.Label>
						</ResponsiveMenu.Option>
					</ResponsiveMenu.RadioGroup>
				</ResponsiveMenu.Content>
			</ResponsiveMenu>
			<span data-testid="picked" className="text-sm">
				{picked.join(',') || 'aucun'} / {language}
			</span>
			<span data-testid="changes" className="text-sm">
				{changes}
			</span>
		</div>
	);
};

// 0, 1, 3 or 100 boxes.
const CountedBoxes = ({ count }: { count: number }) => {
	const [picked, setPicked] = useState<number[]>([]);
	return (
		<ResponsiveMenu>
			<ResponsiveMenu.Trigger render={<Button variant="outline" />}>{count} boxes</ResponsiveMenu.Trigger>
			<ResponsiveMenu.Content title={`${count} cases`}>
				<ResponsiveMenu.Title />
				{count === 0 && <ResponsiveMenu.Subtitle>Rien à cocher</ResponsiveMenu.Subtitle>}
				{Array.from({ length: count }, (_, i) => (
					<ResponsiveMenu.CheckboxItem
						key={i}
						checked={picked.includes(i)}
						onCheckedChange={() => setPicked((now) => (now.includes(i) ? now.filter((n) => n !== i) : [...now, i]))}
					>
						<ResponsiveMenu.Item.Label>Case {String(i + 1).padStart(3, '0')}</ResponsiveMenu.Item.Label>
					</ResponsiveMenu.CheckboxItem>
				))}
			</ResponsiveMenu.Content>
		</ResponsiveMenu>
	);
};

// A row that is pressable: its own press must never run when the menu is used.
const PressableRow = () => {
	const [rowPresses, setRowPresses] = useState(0);
	return (
		// biome-ignore lint: a demo row
		<div
			data-testid="pressable-row"
			onClick={() => setRowPresses((n) => n + 1)}
			className="flex items-center justify-between rounded-control border border-border p-3"
		>
			<span>Ligne cliquable : {rowPresses} appui(s) sur la ligne</span>
			<ResponsiveMenu align="end">
				<Dots label="Actions de la ligne" />
				<ResponsiveMenu.Content title="Actions de la ligne">
					<ResponsiveMenu.Title />
					<ResponsiveMenu.Item onSelect={log('row-edit')}>
						<ResponsiveMenu.Item.Label>Modifier</ResponsiveMenu.Item.Label>
					</ResponsiveMenu.Item>
				</ResponsiveMenu.Content>
			</ResponsiveMenu>
		</div>
	);
};

const WithDialog = () => {
	const [asking, setAsking] = useState(false);
	return (
		<>
			<ResponsiveMenu>
				<ResponsiveMenu.Trigger render={<Button variant="outline" />}>Supprimer ou modifier</ResponsiveMenu.Trigger>
				<ResponsiveMenu.Content title="Mia">
					<ResponsiveMenu.Title />
					<ResponsiveMenu.Item onSelect={log('plain')}>
						<ResponsiveMenu.Item.Label>Une action simple</ResponsiveMenu.Item.Label>
					</ResponsiveMenu.Item>
					<ResponsiveMenu.Item tone="danger" onSelect={() => setAsking(true)}>
						<ResponsiveMenu.Item.Label>Supprimer Mia…</ResponsiveMenu.Item.Label>
					</ResponsiveMenu.Item>
				</ResponsiveMenu.Content>
			</ResponsiveMenu>
			<AlertDialog open={asking} onOpenChange={setAsking}>
				<AlertDialog.Content>
					<AlertDialog.Title>Supprimer Mia ?</AlertDialog.Title>
					<AlertDialog.Description>Cette action est définitive.</AlertDialog.Description>
					<AlertDialog.Actions>
						<AlertDialog.Close>Retour</AlertDialog.Close>
					</AlertDialog.Actions>
				</AlertDialog.Content>
			</AlertDialog>
		</>
	);
};

// A search box inside the menu: its letters are the box's, never a jump to a row.
const WithField = () => (
	<ResponsiveMenu>
		<ResponsiveMenu.Trigger render={<Button variant="outline" />}>Avec un champ</ResponsiveMenu.Trigger>
		<ResponsiveMenu.Content title="Chercher">
			<ResponsiveMenu.Title />
			<input aria-label="Filtrer" data-testid="filter" className="mx-4 mb-2 rounded-control border border-border p-2" />
			{['Per 1', 'Per 2', 'Per 3', 'Pop'].map((name) => (
				<ResponsiveMenu.Item key={name}>
					<ResponsiveMenu.Item.Label>{name}</ResponsiveMenu.Item.Label>
				</ResponsiveMenu.Item>
			))}
		</ResponsiveMenu.Content>
	</ResponsiveMenu>
);

const Bulk = () => (
	<div className="flex items-center gap-3 rounded-control border border-border bg-background p-3">
		<span>3 sélectionnées</span>
		<ResponsiveMenu>
			<ResponsiveMenu.Trigger render={<Button variant="outline" />}>Actions groupées</ResponsiveMenu.Trigger>
			<ResponsiveMenu.Content title="Actions groupées" side="top">
				<ResponsiveMenu.Title />
				<ResponsiveMenu.Item onSelect={log('export')}>
					<ResponsiveMenu.Item.Label>Exporter</ResponsiveMenu.Item.Label>
				</ResponsiveMenu.Item>
				<ResponsiveMenu.Item tone="danger" onSelect={log('bulk-delete')}>
					<ResponsiveMenu.Item.Label>Supprimer</ResponsiveMenu.Item.Label>
				</ResponsiveMenu.Item>
			</ResponsiveMenu.Content>
		</ResponsiveMenu>
	</div>
);

/** A bar fixed at the bottom of the screen: the sheet rises under the finger that opened it. */
const BottomBar = () => (
	<div className="fixed inset-x-0 bottom-0 flex items-center gap-3 border-t border-border bg-background p-3">
		<ResponsiveMenu>
			<ResponsiveMenu.Trigger render={<Button variant="outline" className="h-14 w-full" />}>
				Actions du bas
			</ResponsiveMenu.Trigger>
			<ResponsiveMenu.Content title="Actions du bas">
				<ResponsiveMenu.Title />
				<ResponsiveMenu.Item onSelect={log('bar-export')}>
					<ResponsiveMenu.Item.Label>Exporter</ResponsiveMenu.Item.Label>
				</ResponsiveMenu.Item>
				<ResponsiveMenu.Item tone="danger" onSelect={log('bar-delete')}>
					<ResponsiveMenu.Item.Label>Supprimer</ResponsiveMenu.Item.Label>
				</ResponsiveMenu.Item>
			</ResponsiveMenu.Content>
		</ResponsiveMenu>
	</div>
);

/** A trigger wider than the menu, at the right edge of the page (the account menu with a long name). */
const WideTrigger = () => (
	<div style={{ position: 'fixed', top: 96, right: 16, zIndex: 10 }}>
		<ResponsiveMenu align="end">
			<ResponsiveMenu.Trigger render={<Button variant="outline" className="w-[520px] justify-start" />}>
				Marie-Charlotte de La Tour-Lefèvre-Rousseau
			</ResponsiveMenu.Trigger>
			<ResponsiveMenu.Content title="Compte" className="md:w-64" data-testid="wide-content">
				<ResponsiveMenu.Title>Marie-Charlotte</ResponsiveMenu.Title>
				<ResponsiveMenu.Item>
					<ResponsiveMenu.Item.Label>Profil</ResponsiveMenu.Item.Label>
				</ResponsiveMenu.Item>
			</ResponsiveMenu.Content>
		</ResponsiveMenu>
	</div>
);

/** A menu inside a drawer (a left sheet): Escape closes the menu only. */
const InDrawer = () => {
	const [open, setOpen] = useState(false);
	return (
		<Sheet open={open} onOpenChange={setOpen}>
			<Sheet.Trigger render={<Button variant="outline" />}>Ouvrir le tiroir</Sheet.Trigger>
			<Sheet.Content side="left" title="Tiroir" className="w-72 bg-background p-4">
				<Sheet.Title />
				<ResponsiveMenu>
					<ResponsiveMenu.Trigger render={<Button variant="outline" />}>Menu du tiroir</ResponsiveMenu.Trigger>
					<ResponsiveMenu.Content title="Menu du tiroir">
						<ResponsiveMenu.Title />
						<ResponsiveMenu.Item onSelect={log('drawer-item')}>
							<ResponsiveMenu.Item.Label>Action du tiroir</ResponsiveMenu.Item.Label>
						</ResponsiveMenu.Item>
					</ResponsiveMenu.Content>
				</ResponsiveMenu>
			</Sheet.Content>
		</Sheet>
	);
};

const ResponsiveMenuPage = () => (
	<main className="mx-auto flex max-w-3xl flex-col gap-4 p-6">
		<Section title="Choice menu (tap: sheet below md, dropdown from md)">
			<Transport />
		</Section>
		<Section title="Action menu (nothing checked)">
			<Actions />
		</Section>
		{/* Only with ?fixtures: the visual baselines of this page stay as they are. */}
		{new URLSearchParams(location.search).has('fixtures') && (
			<>
				<Section title="Every kind of item">
					<p data-testid="log" className="mb-2 text-xs text-muted-foreground" />
					<EveryKind />
				</Section>
				<Section title="Boxes: a filter (slow parent, address, exclusive All, radio group)">
					<Filters />
				</Section>
				<Section title="0, 1, 3 and 100 boxes">
					<div className="flex flex-wrap gap-2">
						{[0, 1, 3, 100].map((count) => (
							<CountedBoxes key={count} count={count} />
						))}
					</div>
				</Section>
				<Section title="0, 1, 3 and 100 items">
					<div className="flex flex-wrap gap-2">
						{[0, 1, 3, 100].map((count) => (
							<Counted key={count} count={count} />
						))}
					</div>
				</Section>
				<Section title="A trigger wider than its menu, at the edge of the page">
					<WideTrigger />
				</Section>
				<Section title="A menu in a drawer">
					<InDrawer />
				</Section>
				<Section title="A search box in a menu">
					<WithField />
				</Section>
				<Section title="Pressable row">
					<PressableRow />
				</Section>
				<Section title="An action that opens a dialog">
					<WithDialog />
				</Section>
				<Section title="100 rows, a menu each">
					<ul data-testid="hundred-rows" className="max-h-64 overflow-auto rounded-control border border-border">
						{Array.from({ length: 100 }, (_, i) => (
							<li
								key={i}
								className="flex items-center justify-between border-b border-border px-3 py-1 last:border-b-0"
							>
								Ligne {i + 1}
								<ResponsiveMenu align="end">
									<Dots label={`Actions de la ligne ${i + 1}`} />
									<ResponsiveMenu.Content title={`Actions de la ligne ${i + 1}`}>
										<ResponsiveMenu.Title />
										<ResponsiveMenu.Item onSelect={log(`r${i + 1}`)}>
											<ResponsiveMenu.Item.Label>Modifier</ResponsiveMenu.Item.Label>
										</ResponsiveMenu.Item>
										<ResponsiveMenu.Item tone="danger">
											<ResponsiveMenu.Item.Label>Supprimer</ResponsiveMenu.Item.Label>
										</ResponsiveMenu.Item>
									</ResponsiveMenu.Content>
								</ResponsiveMenu>
							</li>
						))}
					</ul>
				</Section>
				<Section title="Bulk bar (the dropdown opens upward)">
					<Bulk />
				</Section>
				<BottomBar />
			</>
		)}
		<Section title="Option skeleton">
			<BoneRegion>
				{[0, 1, 2].map((i) => (
					<ResponsiveMenu.Option.Skeleton key={i}>
						<ResponsiveMenu.Option.Icon.Skeleton />
						<ResponsiveMenu.Option.Label.Skeleton />
						<ResponsiveMenu.Option.Meta.Skeleton />
					</ResponsiveMenu.Option.Skeleton>
				))}
			</BoneRegion>
		</Section>
	</main>
);

export default ResponsiveMenuPage;
