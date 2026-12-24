import { radii, shadows, statuses, swatches } from '@/lib/theme-names';

// The theme is prefixed: every token is a CSS variable `--radan-ui-<name>`, read here as the page's own colour.
const v = (name: string) => `var(--radan-ui-${name})`;

const Chip = ({ name, bg, fg }: { name: string; bg: string; fg?: string }) => (
	<div className="min-w-0">
		<div className="h-12 rounded-lg border border-border" style={{ background: v(bg), color: fg && v(fg) }} />
		<p className="mt-1.5 truncate font-mono text-[12px] text-muted-foreground">{name}</p>
	</div>
);

const Grid = ({ children }: { children: React.ReactNode }) => (
	<div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-4">{children}</div>
);

/** `<Swatches of="surfaces" />`: one square per token, read from the theme so it follows light and dark. */
export const Swatches = ({ of }: { of: keyof typeof swatches }) => (
	<Grid>
		{swatches[of].map((name) => (
			<Chip key={name} name={name} bg={name} />
		))}
	</Grid>
);

/** Each status tone: its background, with its border and its text colour. */
export const StatusSwatches = () => (
	<div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
		{statuses.map((tone) => (
			<div
				key={tone}
				className="rounded-lg border px-3 py-2.5 text-[14px] font-medium"
				style={{
					background: v(`status-${tone}-background`),
					color: v(`status-${tone}-foreground`),
					borderColor: v(`status-${tone}-border`),
				}}
			>
				{tone}
			</div>
		))}
	</div>
);

export const RadiusSamples = () => (
	<Grid>
		{radii.map(({ utility, token }) => (
			<div key={utility} className="min-w-0">
				<div className={`h-12 border border-border bg-background ${utility}`} />
				<p className="mt-1.5 truncate font-mono text-[12px] text-muted-foreground">{utility}</p>
				<p className="truncate font-mono text-[12px] text-muted-foreground/80">{token}</p>
			</div>
		))}
	</Grid>
);

export const ShadowSamples = () => (
	<div className="mt-4 grid gap-4 rounded-lg bg-muted p-4 sm:grid-cols-3">
		{shadows.map(({ utility, token }) => (
			<div key={utility} className="min-w-0">
				<div className={`h-12 rounded-card bg-popover-surface ${utility}`} />
				<p className="mt-2 truncate font-mono text-[12px]">{utility}</p>
				<p className="truncate font-mono text-[12px] text-muted-foreground">{token}</p>
			</div>
		))}
	</div>
);

export const TypeSamples = () => (
	<div className="mt-4 grid gap-4 sm:grid-cols-2">
		<div className="rounded-card border border-border p-4">
			<p className="font-mono text-[12px] text-muted-foreground">Geist</p>
			<p className="mt-2 text-2xl font-normal">Regular 400</p>
			<p className="text-2xl font-medium">Medium 500</p>
			<p className="text-2xl font-semibold">Semibold 600</p>
		</div>
		<div className="rounded-card border border-border p-4">
			<p className="font-mono text-[12px] text-muted-foreground">Geist Mono</p>
			<p className="mt-2 font-mono text-2xl font-normal">Regular 400</p>
			<p className="font-mono text-2xl font-medium">Medium 500</p>
		</div>
	</div>
);
