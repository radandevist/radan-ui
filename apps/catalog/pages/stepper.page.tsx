import { Stepper } from '@radandevist/radan-ui/stepper';
import { useState } from 'react';

// A catalog page: every state of the stepper, nothing random (the screenshot must be stable).
const Row = ({ title, children }: { title: string; children: React.ReactNode }) => (
	<section className="mb-6">
		<h2 className="mb-2 text-sm font-semibold text-muted-foreground">{title}</h2>
		{children}
	</section>
);

const Demo = ({
	start,
	min,
	max,
	step,
	disabled,
}: {
	start: number;
	min?: number;
	max?: number;
	step?: number;
	disabled?: boolean;
}) => {
	const [n, setN] = useState(start);
	return (
		<Stepper value={n} onValueChange={setN} min={min} max={max} step={step} disabled={disabled}>
			<Stepper.Decrement accessibilityLabel="Decrease quantity" />
			<Stepper.Value accessibilityLabel="Quantity" />
			<Stepper.Increment accessibilityLabel="Increase quantity" />
		</Stepper>
	);
};

const StepperPage = () => (
	<main className="mx-auto max-w-3xl p-6">
		<h1 className="mb-6 text-xl font-semibold">Stepper</h1>
		<Row title="quantity 1 to 999">
			<Demo start={3} min={1} max={999} />
		</Row>
		<Row title="at the minimum (− disabled)">
			<Demo start={1} min={1} max={999} />
		</Row>
		<Row title="at the maximum (+ disabled)">
			<Demo start={5} min={1} max={5} />
		</Row>
		<Row title="decimal step 0.1">
			<Demo start={1.5} min={0} max={10} step={0.1} />
		</Row>
		<Row title="disabled">
			<Demo start={2} min={1} disabled />
		</Row>
		<Row title="Stepper.Skeleton">
			<Stepper.Skeleton />
		</Row>
	</main>
);

export default StepperPage;
