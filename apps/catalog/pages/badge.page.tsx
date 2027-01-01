import { Badge, type BadgeTone } from '@radandevist/radan-ui/badge';

const tones: BadgeTone[] = ['neutral', 'primary', 'success', 'warning', 'danger', 'info'];
const words: Record<BadgeTone, string> = {
	neutral: 'Draft',
	primary: 'Full access',
	success: 'Paid',
	warning: 'Pending',
	danger: 'Overdue',
	info: 'Open',
};

const Check = () => (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={2.5}
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<path d="M5 12.5l4.5 4.5L19 7.5" />
	</svg>
);

/** The app's own icon component: it returns a `Badge.Icon`. */
const MyIcon = () => (
	<Badge.Icon>
		<Check />
	</Badge.Icon>
);

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
	<section className="mt-8">
		<h2 className="mb-3 text-sm font-semibold text-muted-foreground">{title}</h2>
		{children}
	</section>
);

const Row = ({ children }: { children: React.ReactNode }) => (
	<div className="flex flex-wrap items-center gap-2">{children}</div>
);

const texts = [
	'A',
	'12',
	'Payée',
	'Maximilienne-Alexandrine de la Rochefoucauld-Montmorency, partially refunded after the second review',
	'山田太郎の注文は確認待ちです',
	'مدفوع بالكامل',
	'🎉 Done',
];

/** A list of `count` rows, each with a status on the right: the title is cut first, the badge stays whole. */
const StatusList = ({ count }: { count: number }) => (
	<div className="w-80 max-w-full rounded-card border border-border bg-card" data-testid={`list-${count}`}>
		{count === 0 && <p className="px-3 py-6 text-center text-sm text-muted-foreground">Nothing to show.</p>}
		<div className={count > 10 ? 'max-h-64 overflow-y-auto' : undefined}>
			{Array.from({ length: count }, (_, index) => {
				const tone = tones[index % tones.length]!;
				return (
					<div key={index} className="flex min-h-11 items-center gap-3 px-3 text-sm">
						<span className="min-w-0 flex-1 truncate">Order {index + 1} for Maximilienne de la Rochefoucauld</span>
						<Badge tone={tone}>{words[tone]}</Badge>
					</div>
				);
			})}
		</div>
	</div>
);

// A catalog page: the five tones, an icon and a dot, texts that are long, tiny, non Latin or an emoji, a narrow
// parent that cuts, a list of 0, 1, 3 and 100 rows, the skeleton.
const BadgePage = () => (
	<main className="mx-auto max-w-3xl p-6">
		<h1 className="text-xl font-semibold">Badge</h1>
		<Section title="Tones">
			<Row>
				{tones.map((tone) => (
					<Badge key={tone} tone={tone}>
						{words[tone]}
					</Badge>
				))}
			</Row>
		</Section>
		<Section title="With a dot">
			<Row>
				{tones.map((tone) => (
					<Badge key={tone} tone={tone}>
						<Badge.Dot />
						{words[tone]}
					</Badge>
				))}
			</Row>
		</Section>
		<Section title="With an icon">
			<Row>
				{tones.map((tone) => (
					<Badge key={tone} tone={tone}>
						<Badge.Icon>
							<Check />
						</Badge.Icon>
						{words[tone]}
					</Badge>
				))}
			</Row>
		</Section>
		<Section title="Texts: one letter, a number, French, long, Japanese, Arabic, an emoji (in a 16 rem parent)">
			<div className="flex w-64 max-w-full flex-col items-start gap-2">
				{texts.map((text) => (
					<Badge key={text} tone="info">
						{text}
					</Badge>
				))}
			</div>
		</Section>
		<Section title="Long text with an icon and with a dot (in a 12 rem parent)">
			<div className="flex w-48 max-w-full flex-col items-start gap-2">
				<Badge tone="warning">
					<Badge.Icon>
						<Check />
					</Badge.Icon>
					Waiting for the supplier to confirm
				</Badge>
				<Badge tone="danger">
					<Badge.Dot />
					Waiting for the supplier to confirm
				</Badge>
			</div>
		</Section>
		<Section title="Text joined from pieces, and elements, in a 10 rem parent: one label, cut inside the pill">
			<div className="flex w-40 max-w-full flex-col items-start gap-2" data-testid="joined">
				<Badge tone="info">{12} members of the design team today</Badge>
				<Badge tone="warning">
					<Badge.Dot />
					<>
						<b>Waiting</b> for the supplier to confirm today
					</>
				</Badge>
				<Badge tone="success">
					<span>Paid</span> <span>in full</span> <span>on the 14th of next month</span>
				</Badge>
			</div>
		</Section>
		<Section title="A glyph inside the text: a bare svg, the app's own icon, a fragment with a Badge.Icon">
			<div className="flex flex-wrap items-center gap-2" data-testid="glyphs">
				<Badge tone="info">
					<Check />
					Bare svg
				</Badge>
				<Badge tone="warning">
					<MyIcon />
					Own icon
				</Badge>
				<Badge tone="success">
					<>
						<Badge.Icon>
							<Check />
						</Badge.Icon>
						In a fragment
					</>
				</Badge>
				<Badge tone="danger">
					<Check /> 12
				</Badge>
			</div>
		</Section>
		<Section title="A row of 0, 1, 3 and 100 statuses">
			<div className="flex flex-wrap items-start gap-6">
				{[0, 1, 3, 100].map((count) => (
					<div key={count}>
						<h3 className="mb-2 text-xs text-muted-foreground">{count === 1 ? '1 row' : `${count} rows`}</h3>
						<StatusList count={count} />
					</div>
				))}
			</div>
		</Section>
		<Section title="Skeleton (as wide as the real one)">
			<Row>
				<Badge.Skeleton width="w-14" />
				<Badge.Skeleton />
				<Badge.Skeleton width="w-24" />
			</Row>
		</Section>
		<Section title="On a card and on the page">
			<div className="flex flex-wrap gap-4">
				<div className="rounded-card bg-card p-4">
					<Row>
						{tones.map((tone) => (
							<Badge key={tone} tone={tone}>
								{words[tone]}
							</Badge>
						))}
					</Row>
				</div>
				<div className="rounded-card bg-popover-surface p-4">
					<Row>
						{tones.map((tone) => (
							<Badge key={tone} tone={tone}>
								{words[tone]}
							</Badge>
						))}
					</Row>
				</div>
			</div>
		</Section>
	</main>
);

export default BadgePage;
