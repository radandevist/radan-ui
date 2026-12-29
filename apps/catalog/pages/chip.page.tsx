import { Chip } from '@radandevist/radan-ui/chip';
import { useState } from 'react';

// A catalog page: the chip as a removable choice, a long name that is cut, and the counter that switches a view.
const ChipPage = () => {
	const [on, setOn] = useState(false);
	return (
		<main className="mx-auto max-w-3xl p-6">
			<h1 className="mb-6 text-xl font-semibold">Chip</h1>
			<h2 className="mb-2 text-sm font-semibold text-muted-foreground">A choice that can be taken back</h2>
			<div className="flex flex-wrap gap-1.5">
				{['Mia Dupont', 'Hugo Simon', 'Camille Bernard'].map((name) => (
					<Chip key={name} accessibilityLabel={`Remove ${name}`}>
						<Chip.Label>{name}</Chip.Label>
						<Chip.Remove />
					</Chip>
				))}
			</div>
			<h2 className="mt-8 mb-2 text-sm font-semibold text-muted-foreground">A long name is cut, the cross stays</h2>
			<div className="flex w-48 max-w-full">
				<Chip accessibilityLabel="Remove">
					<Chip.Label>Maximilienne-Alexandrine de la Rochefoucauld-Montmorency</Chip.Label>
					<Chip.Remove />
				</Chip>
			</div>
			<h2 className="mt-8 mb-2 text-sm font-semibold text-muted-foreground">
				A counter that switches a view (pressed)
			</h2>
			<div className="flex gap-1.5">
				<Chip pressed={on} accessibilityLabel="Show my choices" onPress={() => setOn(!on)}>
					+98
				</Chip>
				<Chip pressed>+98</Chip>
			</div>
		</main>
	);
};

export default ChipPage;
