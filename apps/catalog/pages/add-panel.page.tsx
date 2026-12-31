import { Demo, type Scenario } from './add-panel-demo';

// A catalog page: the panel in every case the rule asks for (0, 1, 3, 100, more than 100 items, long names, loading, error,
// a save partly refused, a server limit). Each button opens one panel on a made-up server.
const scenarios: Scenario[] = [
	{ id: 'zero', label: '0 items', count: 0 },
	{ id: 'one', label: '1 item', count: 1 },
	{ id: 'three', label: '3 items', count: 3 },
	{ id: 'hundred', label: '100 items', count: 100 },
	{ id: 'many', label: '250 items', count: 250 },
	{ id: 'long', label: 'Very long names', count: 30, long: true },
	{ id: 'loading', label: 'Loading', count: 30, status: 'loading' },
	{ id: 'error', label: 'Error', count: 30, status: 'error' },
	{ id: 'slow', label: 'A search that answers late', count: 250, slow: true },
	{ id: 'refused', label: 'A save partly refused', count: 40, refuses: true },
	{ id: 'states', label: 'Every state of a row, square logos', count: 6, states: true },
	{ id: 'limit', label: 'Server limit of 20 per save', count: 250, limit: 20 },
];

const AddPanelPage = () => (
	<main className="mx-auto max-w-3xl p-6">
		<h1 className="mb-2 text-xl font-semibold">AddPanel</h1>
		<p className="mb-6 text-sm text-muted-foreground">
			A drawer on the right from 768 px, a bottom sheet below. Nothing is saved before the confirmation.
		</p>
		<div className="grid gap-4 sm:grid-cols-2">
			{scenarios.map((scenario) => (
				<Demo key={scenario.id} scenario={scenario} />
			))}
		</div>
	</main>
);

export default AddPanelPage;
