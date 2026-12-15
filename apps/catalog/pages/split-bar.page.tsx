import { SplitBar } from '@radandevist/radan-ui/split-bar';

import { LandedCostCard, Section } from './estimation-v3.demo';

// A catalog page: the split bar in the estimation sheet, every tone, the edge cases and the skeleton (nothing random).
const tones = ['chart-1', 'chart-2', 'chart-3', 'chart-4'] as const;

const SplitBarPage = () => (
	<main className="mx-auto max-w-3xl p-6">
		<h1 className="mb-6 text-xl font-semibold">SplitBar</h1>
		<Section title="Estimation sheet v3: the landed cost (purchase / freight / fees)">
			<div className="max-w-md">
				<LandedCostCard />
			</div>
		</Section>
		<Section title="Every tone, with its legend dot">
			<div className="flex flex-col gap-3">
				<SplitBar label="Four tones" locale="en">
					{tones.map((tone) => (
						<SplitBar.Segment key={tone} value={1} tone={tone}>
							{tone}
						</SplitBar.Segment>
					))}
				</SplitBar>
				<p className="flex flex-wrap gap-4 text-sm text-foreground-secondary">
					{tones.map((tone) => (
						<span key={tone}>
							<SplitBar.Legend tone={tone} /> {tone}
						</span>
					))}
				</p>
			</div>
		</Section>
		<Section title="One segment (100 %)">
			<SplitBar label="One segment" locale="en">
				<SplitBar.Segment value={42} tone="chart-1">
					Purchase
				</SplitBar.Segment>
			</SplitBar>
		</Section>
		<Section title="A share under 1 % keeps 4 px and reads « < 1 % » (999 : 1)">
			<SplitBar label="Tiny share" locale="en">
				<SplitBar.Segment value={999} tone="chart-2">
					Freight
				</SplitBar.Segment>
				<SplitBar.Segment value={1} tone="chart-3">
					Fees
				</SplitBar.Segment>
			</SplitBar>
		</Section>
		<Section title="Zero, negative and unknown values are skipped (0, −5, NaN, 2, 1)">
			<SplitBar label="Skipped values" locale="en">
				<SplitBar.Segment value={0} tone="chart-1">
					Zero
				</SplitBar.Segment>
				<SplitBar.Segment value={-5} tone="chart-1">
					Negative
				</SplitBar.Segment>
				<SplitBar.Segment value={Number.NaN} tone="chart-1">
					Unknown
				</SplitBar.Segment>
				<SplitBar.Segment value={2} tone="chart-2">
					Freight
				</SplitBar.Segment>
				<SplitBar.Segment value={1} tone="chart-4">
					Pickup
				</SplitBar.Segment>
			</SplitBar>
		</Section>
		<Section title="Nothing to split (all zero): an outlined empty track">
			<SplitBar label="Empty" locale="en">
				<SplitBar.Segment value={0} tone="chart-1">
					Purchase
				</SplitBar.Segment>
			</SplitBar>
		</Section>
		<Section title="Limit: segments must be direct children (or in arrays / fragments)">
			<p className="text-sm text-foreground-secondary">
				The bar reads its children's props: a <code>SplitBar.Segment</code> wrapped in your own component is not seen.
				It is dropped, with a console warning in development.
			</p>
		</Section>
		<Section title="Skeleton: the bar and the legend dot">
			<div className="flex flex-col gap-3">
				<SplitBar.Skeleton />
				<p className="text-sm">
					<SplitBar.Legend.Skeleton />
				</p>
			</div>
		</Section>
	</main>
);

export default SplitBarPage;
