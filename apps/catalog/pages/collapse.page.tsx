import { Button } from '@radandevist/radan-ui/button';
import { Card } from '@radandevist/radan-ui/card';
import { Collapse } from '@radandevist/radan-ui/collapse';
import { useState } from 'react';

// A catalog page: open, closed, and one that toggles (the screenshot shows the resting states only).
const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
	<section className="mb-8">
		<h2 className="mb-3 text-sm font-semibold text-muted-foreground">{title}</h2>
		{children}
	</section>
);

const Block = ({ children }: { children: React.ReactNode }) => (
	<Card>
		<Card.Body>{children}</Card.Body>
	</Card>
);

const Toggle = () => {
	const [open, setOpen] = useState(false);
	return (
		<div className="flex flex-col gap-4">
			<div className="flex items-center gap-2">
				<Button onClick={() => setOpen((v) => !v)}>{open ? 'Hide' : 'Show'}</Button>
				<Collapse open={open}>
					<Button variant="ghost">Appears in the bar</Button>
				</Collapse>
			</div>
			<Collapse open={open} axis="y">
				<Block>Appears in the page column</Block>
			</Collapse>
		</div>
	);
};

const CollapsePage = () => (
	<main className="mx-auto flex max-w-3xl flex-col gap-4 p-6">
		<Section title="Open (axis y)">
			<Collapse open axis="y">
				<Block>Open block</Block>
			</Collapse>
		</Section>
		<Section title="Closed (axis y, takes back its gap)">
			<Collapse open={false} axis="y">
				<Block>Closed block: inert and aria-hidden</Block>
			</Collapse>
		</Section>
		<Section title="Toolbar buttons (axis x, from left and right)">
			<div className="flex gap-2">
				<Collapse open>
					<Button>Open</Button>
				</Collapse>
				<Collapse open={false}>
					<Button>Closed</Button>
				</Collapse>
				<Collapse open from="right">
					<Button>From right</Button>
				</Collapse>
			</div>
		</Section>
		<Section title="Toggle">
			<Toggle />
		</Section>
	</main>
);

export default CollapsePage;
