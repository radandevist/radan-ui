import { Button } from '@radandevist/radan-ui/button';
import type { ButtonSize, ButtonVariant } from '@radandevist/radan-ui/button';

// A catalog page: every variant, size and state of the component, nothing random (the screenshot must be stable).
const variants: ButtonVariant[] = ['default', 'outline', 'secondary', 'ghost', 'destructive', 'link'];
const sizes: ButtonSize[] = ['default', 'xs', 'sm', 'lg'];

const Plus = () => (
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
		<path d="M12 5v14M5 12h14" />
	</svg>
);

const Row = ({ title, children }: { title: string; children: React.ReactNode }) => (
	<section className="mb-8">
		<h2 className="mb-3 text-sm font-semibold text-muted-foreground">{title}</h2>
		<div className="flex flex-wrap items-center gap-3">{children}</div>
	</section>
);

const ButtonPage = () => (
	<main className="mx-auto max-w-3xl p-6">
		<h1 className="mb-6 text-xl font-semibold">Button</h1>
		{sizes.map((size) => (
			<Row key={size} title={`size ${size}`}>
				{variants.map((variant) => (
					<Button key={variant} variant={variant} size={size}>
						{variant}
					</Button>
				))}
			</Row>
		))}
		<Row title="size icon">
			{variants.map((variant) => (
				<Button key={variant} variant={variant} size="icon" accessibilityLabel={variant}>
					+
				</Button>
			))}
		</Row>
		<Row title="icon sizes (xs 24, sm 32, icon 36, lg 40)">
			{(['icon-xs', 'icon-sm', 'icon', 'icon-lg'] as const).map((size) => (
				<Button key={size} variant="outline" size={size} accessibilityLabel={size}>
					<svg
						aria-hidden
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth={2}
						className={size === 'icon-xs' ? undefined : 'size-4'}
					>
						<path d="M12 5v14M5 12h14" />
					</svg>
				</Button>
			))}
		</Row>
		<Row title="Button.Skeleton, one per size">
			{(['default', 'xs', 'sm', 'lg', 'icon', 'icon-xs', 'icon-sm', 'icon-lg'] as const).map((size) => (
				<Button.Skeleton key={size} size={size} />
			))}
		</Row>
		<Row title="disabled">
			{variants.map((variant) => (
				<Button key={variant} variant={variant} disabled>
					{variant}
				</Button>
			))}
		</Row>
		<Row title="rest / busy, side by side, same size: text only (centred spinner), icon + text (spinner takes the icon's place), icon only">
			{variants.flatMap((variant) => [
				<Button key={`${variant}-rest`} variant={variant}>
					{variant}
				</Button>,
				<Button key={`${variant}-busy`} variant={variant} loading>
					{variant}
				</Button>,
			])}
			<Button variant="outline">
				<Plus />
				Add
			</Button>
			<Button variant="outline" loading>
				<Plus />
				Add
			</Button>
			<Button variant="outline" size="icon" accessibilityLabel="add">
				<Plus />
			</Button>
			<Button variant="outline" size="icon" loading accessibilityLabel="adding">
				<Plus />
			</Button>
			<Button variant="outline" size="icon-xs" accessibilityLabel="add xs">
				<Plus />
			</Button>
			<Button variant="outline" size="icon-xs" loading accessibilityLabel="adding xs">
				<Plus />
			</Button>
			<Button variant="outline" aria-busy>
				aria-busy only
			</Button>
		</Row>
		<Row title="icons in the label, text classes in className">
			<Button variant="ghost" className="text-destructive">
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
					<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
				</svg>
				Delete
			</Button>
			<Button variant="outline" size="sm">
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
					<path d="M12 5v14M5 12h14" />
				</svg>
				Add
			</Button>
		</Row>
		<Row title="className / labelClassName">
			<Button className="rounded-card" labelClassName="text-status-success" variant="outline">
				rounded-card, success label
			</Button>
		</Row>
	</main>
);

export default ButtonPage;
