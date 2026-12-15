import { Callout } from '@radandevist/radan-ui/callout';
import { Card } from '@radandevist/radan-ui/card';

import { AiWarningsCard, Section, icons } from './estimation-v3.demo';

// A catalog page: the « à vérifier » points of the estimation sheet, both tones, a long text, the skeleton.
const CalloutPage = () => (
	<main className="mx-auto max-w-3xl p-6">
		<h1 className="mb-6 text-xl font-semibold">Callout</h1>
		<Section title="Estimation sheet v3: the AI's points to check (warning)">
			<div className="max-w-md">
				<AiWarningsCard />
			</div>
		</Section>
		<Section title="Both tones">
			<div className="flex flex-col gap-3.5">
				<Callout tone="warning">
					<Callout.Icon label="Warning:">{icons.alert}</Callout.Icon>
					<Callout.Text>No dimension written: check the size</Callout.Text>
				</Callout>
				<Callout tone="info">
					<Callout.Icon label="Info:">{icons.info}</Callout.Icon>
					<Callout.Text>New screenshots since the analysis: run it again</Callout.Text>
				</Callout>
			</div>
		</Section>
		<Section title="A long text wraps beside the icon">
			<div className="max-w-xs">
				<Callout tone="warning">
					<Callout.Icon label="Warning:">{icons.alert}</Callout.Icon>
					<Callout.Text>
						Seven colours; the taro purple three-level one was picked, the 7 ¥ one is the simple grey version without
						wheels
					</Callout.Text>
				</Callout>
			</div>
		</Section>
		<Section title="Skeleton">
			<Card.Skeleton>
				<Card.Body.Skeleton className="flex flex-col gap-3.5">
					{['w-2/3', 'w-3/4', 'w-1/2'].map((width) => (
						<Callout.Skeleton key={width}>
							<Callout.Icon.Skeleton />
							<Callout.Text.Skeleton width={width} />
						</Callout.Skeleton>
					))}
				</Card.Body.Skeleton>
			</Card.Skeleton>
		</Section>
	</main>
);

export default CalloutPage;
