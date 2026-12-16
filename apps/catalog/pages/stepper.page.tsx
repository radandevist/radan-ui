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

const fr = (n: number) => String(n).replace('.', ',');

const FramedDemo = ({
	start,
	unit,
	step,
	max,
	invalid,
	disabled,
}: {
	start: number;
	unit?: string;
	step?: number;
	max?: number;
	invalid?: boolean;
	disabled?: boolean;
}) => {
	const [n, setN] = useState(start);
	return (
		<Stepper
			value={n}
			onValueChange={setN}
			format={fr}
			snap={false}
			disabled={disabled}
			className="w-[194px] md:w-[170px]"
			step={step}
			max={max}
		>
			<Stepper.Frame>
				<Stepper.Value accessibilityLabel="Margin" invalid={invalid} />
				<Stepper.Decrement accessibilityLabel="Decrease margin" />
				<Stepper.Increment accessibilityLabel="Increase margin" />
				{unit ? <Stepper.Unit>{unit}</Stepper.Unit> : null}
			</Stepper.Frame>
		</Stepper>
	);
};

const StepperPage = () => (
	<main className="mx-auto max-w-3xl p-6">
		<h1 className="mb-6 text-xl font-semibold">Stepper</h1>
		<p className="sr-only">
			Hold − or + : the first step is at the press, the repeat starts after 400 ms and speeds up (150, 100, 60, then 40
			ms). A tap at a bound never focuses the field.
		</p>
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
		<Row title="Stepper.Frame, percent (step 0,1, capped at 100, decimal comma)">
			<FramedDemo start={12.5} unit="%" step={0.1} max={100} />
		</Row>
		<Row title="Stepper.Frame, Ar (step 1)">
			<FramedDemo start={25000} unit="Ar" step={1} />
		</Row>
		<Row title="Stepper.Frame, no unit, no step (decimals of the value: 12,5 steps by 0,1)">
			<FramedDemo start={12.5} />
		</Row>
		<Row title="Stepper.Frame, at the cap (+ disabled)">
			<FramedDemo start={100} unit="%" step={0.1} max={100} />
		</Row>
		<Row title="Stepper.Frame, invalid">
			<FramedDemo start={7} unit="kg" invalid />
		</Row>
		<Row title="Stepper.Frame, disabled">
			<FramedDemo start={7} unit="kg" disabled />
		</Row>
		<Row title="Stepper.Skeleton.Frame">
			<Stepper.Skeleton.Frame className="w-[194px] md:w-[170px]" />
		</Row>
		<Row title="Stepper.Skeleton">
			<Stepper.Skeleton />
		</Row>
	</main>
);

export default StepperPage;
