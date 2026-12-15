import { BoneRegion } from '@radandevist/radan-ui/bone-region';
import { Button } from '@radandevist/radan-ui/button';
import { ResponsiveMenu } from '@radandevist/radan-ui/responsive-menu';
import type { ReactNode } from 'react';
import { useState } from 'react';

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
			<ResponsiveMenu.Content className="min-w-[max(220px,var(--anchor-width))]">
				<ResponsiveMenu.Title>Transport</ResponsiveMenu.Title>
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
		<ResponsiveMenu.Content>
			<ResponsiveMenu.Title>Actions du colis</ResponsiveMenu.Title>
			<ResponsiveMenu.Option value="measure">
				<ResponsiveMenu.Option.Icon>
					<Glyph />
				</ResponsiveMenu.Option.Icon>
				<ResponsiveMenu.Option.Label>Mesurer</ResponsiveMenu.Option.Label>
			</ResponsiveMenu.Option>
		</ResponsiveMenu.Content>
	</ResponsiveMenu>
);

const ResponsiveMenuPage = () => (
	<main className="mx-auto flex max-w-3xl flex-col gap-4 p-6">
		<Section title="Choice menu (tap: sheet below md, dropdown from md)">
			<Transport />
		</Section>
		<Section title="Action menu (nothing checked)">
			<Actions />
		</Section>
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
