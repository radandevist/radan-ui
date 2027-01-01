import { Avatar, type AvatarSize } from '@radandevist/radan-ui/avatar';
import { useState } from 'react';

const sizes: AvatarSize[] = ['xs', 'sm', 'md', 'lg', 'xl'];

// A picture for the catalog: a drawn SVG, so the page needs no network.
const picture = (hue: number) =>
	`data:image/svg+xml;utf8,${encodeURIComponent(
		`<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" fill="hsl(${hue} 60% 55%)"/><circle cx="32" cy="26" r="11" fill="white" opacity=".85"/><ellipse cx="32" cy="58" rx="22" ry="18" fill="white" opacity=".85"/></svg>`,
	)}`;

// One name for each of the eight colours, in the order of the first app's palette.
const palette = ['Tiana', 'Mia Dupont', 'Fanja', 'Zo', 'Elsa Moreau', 'Hugo Simon', 'Soa', 'Mamy'];

const texts: [string, string][] = [
	['One letter', 'Acme'],
	['Two words', 'Mia Dupont'],
	['Three words', 'Jean-Claude Van Damme'],
	['Very long', 'Maximilienne-Alexandrine de la Rochefoucauld-Montmorency'],
	['An e-mail', 'lucas.bertin@example.com'],
	['An e-mail, one part', 'tiana@example.com'],
	['Japanese', '山田 太郎'],
	['Arabic', 'مريم علي'],
	['Accents', 'Élodie Ñandú'],
	['An emoji', '😀 Party'],
	['A family emoji', '👨‍👩‍👧 Family'],
	['Empty name', ''],
	['Spaces only', '   '],
];

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
	<section className="mt-8">
		<h2 className="mb-3 text-sm font-semibold text-muted-foreground">{title}</h2>
		{children}
	</section>
);

const Robot = () => (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={2}
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<rect x="4" y="8" width="16" height="12" rx="3" />
		<path d="M12 4v4M9 13h.01M15 13h.01M9 17h6" />
	</svg>
);

/** The picture changes to another one: the old one must never show beside the initials. */
const ChangingPicture = () => {
	const [index, setIndex] = useState(1);
	return (
		<div className="flex items-center gap-3 text-sm" data-testid="changing-picture">
			<Avatar name="Mia Dupont" src={`/late-picture-${index}.svg`} size="xl" />
			<button
				type="button"
				className="rounded-control border border-border px-3 py-1.5"
				onClick={() => setIndex((now) => (now === 1 ? 2 : 1))}
			>
				Change the picture
			</button>
		</div>
	);
};

/** The picture arrives late: the initials hold the place, then the picture replaces them, and nothing moves. */
const SlowPicture = () => {
	const [src, setSrc] = useState<string | null>(null);
	return (
		<div className="flex items-center gap-3 text-sm" data-testid="slow-picture">
			<Avatar name="Mia Dupont" src={src} size="lg" />
			<button
				type="button"
				className="rounded-control border border-border px-3 py-1.5"
				onClick={() => setSrc((now) => (now ? null : picture(200)))}
			>
				{src ? 'Remove the picture' : 'Load the picture'}
			</button>
		</div>
	);
};

/** A list of `count` rows: avatar, name beside it, nothing said twice. A picture on every fourth, one broken on every fifth. */
const PeopleList = ({ count }: { count: number }) => (
	<div className="w-80 max-w-full rounded-card border border-border bg-card" data-testid={`list-${count}`}>
		{count === 0 && <p className="px-3 py-6 text-center text-sm text-muted-foreground">Nobody yet.</p>}
		<div className={count > 10 ? 'max-h-64 overflow-y-auto' : undefined}>
			{Array.from({ length: count }, (_, index) => {
				const name = `Person ${index + 1} de la Rochefoucauld`;
				let src: string | undefined;
				if (index % 4 === 3) {
					src = picture((index * 37) % 360);
				} else if (index % 5 === 4) {
					src = '/missing-picture.png';
				}
				return (
					<div key={index} className="flex min-h-11 items-center gap-3 px-3 text-sm">
						<Avatar name={name} src={src} />
						<span className="min-w-0 truncate">{name}</span>
					</div>
				);
			})}
		</div>
	</div>
);

// A catalog page: sizes, person and organisation, the eight colours, a picture, a broken and a late picture, an icon,
// names that are long, tiny, non Latin, an emoji or empty, a list of 0, 1, 3 and 100 rows, the skeleton.
const AvatarPage = () => (
	<main className="mx-auto max-w-3xl p-6">
		<h1 className="text-xl font-semibold">Avatar</h1>
		<Section title="Sizes: 20, 28, 32, 40 and 56 px, person (round) then organisation (square)">
			<div className="flex flex-col gap-3">
				{(['person', 'organisation'] as const).map((kind) => (
					<div key={kind} className="flex items-end gap-4">
						{sizes.map((size) => (
							<Avatar key={size} name="Mia Dupont" size={size} kind={kind} />
						))}
					</div>
				))}
			</div>
		</Section>
		<Section title="The eight colours: the same name always gets the same one">
			<div className="flex flex-wrap gap-3">
				{palette.map((name) => (
					<div key={name} className="flex flex-col items-center gap-1 text-xs text-muted-foreground">
						<Avatar name={name} size="lg" />
						{name}
					</div>
				))}
			</div>
		</Section>
		<Section title="Picture, broken picture, late picture, icon">
			<div className="flex flex-wrap items-center gap-4">
				<Avatar name="Mia Dupont" src={picture(20)} size="lg" />
				<Avatar name="Acme" src={picture(140)} size="lg" kind="organisation" />
				<Avatar name="Hugo Simon" src="/missing-picture.png" size="lg" />
				<Avatar name="System" size="lg">
					<Avatar.Icon>
						<Robot />
					</Avatar.Icon>
				</Avatar>
				<Avatar name="System" size="sm">
					<Avatar.Icon>
						<Robot />
					</Avatar.Icon>
				</Avatar>
				<Avatar name="Invitation" size="sm">
					<Avatar.Icon className="bg-primary text-primary-foreground">
						<Robot />
					</Avatar.Icon>
				</Avatar>
				<Avatar name="Nobody">{null}</Avatar>
				<SlowPicture />
				<ChangingPicture />
			</div>
		</Section>
		<Section title="Names">
			<div className="grid grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-x-6 gap-y-4">
				{texts.map(([title, name]) => (
					<div key={title} className="flex items-center gap-2 text-sm">
						<Avatar name={name} size="lg" />
						<span className="min-w-0 truncate text-muted-foreground">{title}</span>
					</div>
				))}
			</div>
		</Section>
		<Section title="Named alone (accessibilityLabel) and beside its name (hidden)">
			<div className="flex flex-col gap-3 text-sm">
				<div className="flex items-center gap-2">
					<Avatar name="Mia Dupont" accessibilityLabel="Mia Dupont" size="lg" />
					<span className="text-muted-foreground">alone: read as « Mia Dupont »</span>
				</div>
				<div className="flex items-center gap-2">
					<Avatar name="Mia Dupont" size="lg" />
					Mia Dupont
					<span className="text-muted-foreground">beside the name: read once</span>
				</div>
			</div>
		</Section>
		<Section title="A list of 0, 1, 3 and 100 rows">
			<div className="flex flex-wrap items-start gap-6">
				{[0, 1, 3, 100].map((count) => (
					<div key={count}>
						<h3 className="mb-2 text-xs text-muted-foreground">{count === 1 ? '1 row' : `${count} rows`}</h3>
						<PeopleList count={count} />
					</div>
				))}
			</div>
		</Section>
		<Section title="Skeleton">
			<div className="flex items-end gap-4">
				{sizes.map((size) => (
					<Avatar.Skeleton key={size} size={size} />
				))}
				<Avatar.Skeleton size="xl" kind="organisation" />
			</div>
		</Section>
	</main>
);

export default AvatarPage;
