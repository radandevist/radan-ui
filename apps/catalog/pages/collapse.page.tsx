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

// Fixtures for the browser tests (apps/catalog/tests/collapse.spec.ts): a control right before an open Collapse, a
// nested pair, and a toggle that counts `onClosed`.
const Hits = () => (
	<div className="flex flex-col gap-4">
		<div data-demo="hit-y">
			<button type="button" data-hit="before" className="mb-1.5 h-10 w-40 border">
				Above (6 px)
			</button>
			<Collapse open axis="y">
				<Block>Open block</Block>
			</Collapse>
		</div>
		<div data-demo="hit-x" className="flex">
			<button type="button" data-hit="before" className="h-10 w-40 border">
				Before (0 px)
			</button>
			<Collapse open>
				<Button>Next</Button>
			</Collapse>
		</div>
		<div data-demo="hit-nested">
			<button type="button" data-hit="before" className="mb-1.5 h-10 w-40 border">
				Above (6 px)
			</button>
			<Collapse open axis="y">
				<Collapse open axis="y">
					<button type="button" data-hit="inner" className="h-10 w-40 border">
						Inner
					</button>
				</Collapse>
			</Collapse>
		</div>
		<div data-demo="hit-closed" className="flex">
			<Collapse open={false}>
				<button type="button" data-hit="inner" className="h-10 w-40 border">
					Closed x
				</button>
			</Collapse>
			<button type="button" data-hit="after" className="h-10 w-40 border">
				After
			</button>
		</div>
	</div>
);

const Timed = () => {
	const [open, setOpen] = useState(true);
	const [closed, setClosed] = useState(0);
	return (
		<div data-demo="timed" data-closed={closed}>
			<Button onClick={() => setOpen((v) => !v)}>Toggle</Button>
			<div className="flex items-center">
				<Collapse open={open} onClosed={() => setClosed((n) => n + 1)}>
					<Button data-axis="x">X content</Button>
				</Collapse>
			</div>
			<Collapse open={open} axis="y" onClosed={() => setClosed((n) => n + 1)}>
				<div data-axis="y">
					<Block>Y content</Block>
				</div>
			</Collapse>
			<p>after</p>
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
		{/* Only with ?fixtures: the visual baselines of this page stay as they are. */}
		{new URLSearchParams(location.search).has('fixtures') && (
			<>
				<Section title="Clicks next to an open Collapse">
					<Hits />
				</Section>
				<Section title="Timed toggle">
					<Timed />
				</Section>
			</>
		)}
	</main>
);

export default CollapsePage;
