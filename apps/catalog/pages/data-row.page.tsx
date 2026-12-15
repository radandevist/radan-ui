import { Card } from '@radandevist/radan-ui/card';
import { DataRow } from '@radandevist/radan-ui/data-row';
import { SplitBar } from '@radandevist/radan-ui/split-bar';

import { InvestCard, LandedCostCard, Section, icons } from './estimation-v3.demo';

// A catalog page: the rows of the estimation sheet, both list variants, the edge cases and the skeleton.
const DataRowPage = () => (
	<main className="mx-auto max-w-3xl p-6">
		<h1 className="mb-6 text-xl font-semibold">DataRow</h1>
		<Section title="Estimation sheet v3: the cost rows (plain) and the quantity card (divided)">
			<div className="flex max-w-md flex-col gap-3">
				<LandedCostCard />
				<InvestCard />
			</div>
		</Section>
		<Section title="Divided (default): icon, label, mark, hint, secondary value, value">
			<Card>
				<Card.Body className="py-1">
					<DataRow.List>
						<DataRow>
							<DataRow.Label>
								<DataRow.Icon>{icons.cart}</DataRow.Icon>
								Purchase
							</DataRow.Label>
							<DataRow.Secondary>16.8 ¥</DataRow.Secondary>
							<DataRow.Value>11,676</DataRow.Value>
						</DataRow>
						<DataRow>
							<DataRow.Label>Without icon nor secondary value</DataRow.Label>
							<DataRow.Value>735</DataRow.Value>
						</DataRow>
						<DataRow>
							<DataRow.Label>
								Freight (forwarder's bill)
								<DataRow.Hint>Replaces the computed freight</DataRow.Hint>
							</DataRow.Label>
							<DataRow.Value>28,318</DataRow.Value>
						</DataRow>
						<DataRow>
							<DataRow.Label title="A very long label that does not fit on one line of a phone, so it is cut with an ellipsis">
								<DataRow.Icon>{icons.receipt}</DataRow.Icon>A very long label that does not fit on one line of a phone,
								so it is cut with an ellipsis
								<DataRow.Mark>
									<SplitBar.Legend tone="chart-3" />
								</DataRow.Mark>
							</DataRow.Label>
							<DataRow.Secondary>0.8 kg</DataRow.Secondary>
							<DataRow.Value>28,318</DataRow.Value>
						</DataRow>
						<DataRow>
							<DataRow.Label>Value as a node (unknown, with its reason)</DataRow.Label>
							<DataRow.Value>
								<span className="text-muted-foreground" title="Weight unknown">
									—
								</span>
							</DataRow.Value>
						</DataRow>
					</DataRow.List>
				</Card.Body>
			</Card>
		</Section>
		<Section title="Skeleton (plain list, then divided)">
			<div className="flex max-w-md flex-col gap-3">
				<Card.Skeleton>
					<Card.Body.Skeleton>
						<DataRow.List.Skeleton variant="plain">
							{['w-14', 'w-10', 'w-40'].map((width) => (
								<DataRow.Skeleton key={width}>
									<DataRow.Label.Skeleton width={width}>
										<DataRow.Icon.Skeleton />
										<DataRow.Mark>
											<SplitBar.Legend.Skeleton />
										</DataRow.Mark>
									</DataRow.Label.Skeleton>
									<DataRow.Secondary.Skeleton />
									<DataRow.Value.Skeleton />
								</DataRow.Skeleton>
							))}
						</DataRow.List.Skeleton>
					</Card.Body.Skeleton>
				</Card.Skeleton>
				<Card.Skeleton>
					<Card.Body.Skeleton className="py-1">
						<DataRow.List.Skeleton>
							{['w-36', 'w-40'].map((width) => (
								<DataRow.Skeleton key={width}>
									<DataRow.Label.Skeleton width={width}>
										<DataRow.Icon.Skeleton />
									</DataRow.Label.Skeleton>
									<DataRow.Value.Skeleton size="xl" width="w-20" />
								</DataRow.Skeleton>
							))}
						</DataRow.List.Skeleton>
					</Card.Body.Skeleton>
				</Card.Skeleton>
			</div>
		</Section>
	</main>
);

export default DataRowPage;
