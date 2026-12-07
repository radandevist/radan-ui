import { Tabs } from '@radandevist/radan-ui/tabs';
import type { ReactNode } from 'react';
import { useState } from 'react';

// A catalog page: both looks, as buttons and as links, with counts and icons, then their skeletons.
const Section = ({ title, children }: { title: string; children: ReactNode }) => (
	<section className="mb-8">
		<h2 className="mb-3 text-sm font-semibold text-muted-foreground">{title}</h2>
		{children}
	</section>
);

const Dot = () => (
	<svg viewBox="0 0 16 16" aria-hidden="true">
		<circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="2" />
	</svg>
);

const Buttons = ({ variant }: { variant: 'underline' | 'segmented' }) => {
	const [value, setValue] = useState('open');
	return (
		<Tabs value={value} onValueChange={setValue}>
			<Tabs.List variant={variant} aria-label={`${variant} buttons`}>
				<Tabs.Tab value="open">
					<Dot />
					Open
					<Tabs.Count>12</Tabs.Count>
				</Tabs.Tab>
				<Tabs.Tab value="done">
					<Dot />
					Done
					<Tabs.Count>3</Tabs.Count>
				</Tabs.Tab>
				<Tabs.Tab value="empty">
					Articles
					<Tabs.Count>0</Tabs.Count>
				</Tabs.Tab>
				<Tabs.Tab value="late">Late</Tabs.Tab>
			</Tabs.List>
		</Tabs>
	);
};

// Links keep the value in step with the URL themselves; here a hash, so the page stays put.
const Links = ({ variant }: { variant: 'underline' | 'segmented' }) => {
	const [value, setValue] = useState('open');
	return (
		<Tabs value={value} onValueChange={setValue}>
			<Tabs.List variant={variant} aria-label={`${variant} links`}>
				{(['open', 'done', 'late'] as const).map((tab) => (
					<Tabs.Tab key={tab} value={tab} render={<a href={`#${tab}`} />}>
						{tab}
						<Tabs.Count>{tab === 'late' ? 0 : 4}</Tabs.Count>
					</Tabs.Tab>
				))}
			</Tabs.List>
		</Tabs>
	);
};

const Skeleton = ({ variant }: { variant: 'underline' | 'segmented' }) => (
	<Tabs.List.Skeleton variant={variant}>
		{[1, 2, 3].map((n) => (
			<Tabs.Tab.Skeleton key={n}>
				<Tabs.Tab.Label.Skeleton />
				<Tabs.Count.Skeleton />
			</Tabs.Tab.Skeleton>
		))}
	</Tabs.List.Skeleton>
);

const TabsPage = () => (
	<main className="mx-auto max-w-3xl p-6">
		<h1 className="mb-6 text-xl font-semibold">Tabs</h1>
		<Section title="Underline (a page's main content), buttons">
			<Buttons variant="underline" />
		</Section>
		<Section title="Underline, links">
			<Links variant="underline" />
		</Section>
		<Section title="Segmented (a closed surface), buttons">
			<div className="rounded-card border border-border p-3">
				<Buttons variant="segmented" />
			</div>
		</Section>
		<Section title="Segmented, links">
			<div className="rounded-card border border-border p-3">
				<Links variant="segmented" />
			</div>
		</Section>
		<Section title="Tabs.List.Skeleton, underline">
			<Skeleton variant="underline" />
		</Section>
		<Section title="Tabs.List.Skeleton, segmented">
			<div className="rounded-card border border-border p-3">
				<Skeleton variant="segmented" />
			</div>
		</Section>
	</main>
);

export default TabsPage;
