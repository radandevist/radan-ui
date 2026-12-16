import { Slider } from '@radandevist/radan-ui/slider';
import { useState } from 'react';

// A catalog page: every state of the slider, nothing random (the screenshot must be stable).
const Row = ({ title, children }: { title: string; children: React.ReactNode }) => (
	<section className="mb-6">
		<h2 className="mb-2 text-sm font-semibold text-muted-foreground">{title}</h2>
		{children}
	</section>
);

const percent = (n: number) => `${n} %`;
// The margin simulator's scale: a tick every 10, the main ones labelled.
const majors = [0, 25, 50, 75, 100, 150];
const minors = [10, 20, 30, 40, 60, 70, 80, 90, 110, 120, 130, 140];

const MarginMarks = () => (
	<Slider.Marks>
		{minors.map((n) => (
			<Slider.Mark key={n} value={n} />
		))}
		{majors.map((n) => (
			<Slider.Mark key={n} value={n} major>
				{String(n)}
			</Slider.Mark>
		))}
	</Slider.Marks>
);

const Margin = ({ start, disabled }: { start: number; disabled?: boolean }) => {
	const [n, setN] = useState(start);
	return (
		<>
			<p className="mb-1 text-center text-2xl font-semibold tabular-nums">{percent(n)}</p>
			<Slider
				value={n}
				onValueChange={setN}
				min={0}
				max={150}
				step={5}
				format={percent}
				disabled={disabled}
				accessibilityLabel="Margin"
			>
				<Slider.Track>
					<Slider.Range />
					<Slider.Thumb />
				</Slider.Track>
				<MarginMarks />
			</Slider>
		</>
	);
};

const SliderPage = () => (
	<main className="mx-auto max-w-3xl p-6">
		<h1 className="mb-6 text-xl font-semibold">Slider</h1>
		<Row title="controlled, 0 to 150 % by 5, marks every 10, labels on the main ones">
			<Margin start={100} />
		</Row>
		<Row title="at the minimum">
			<Margin start={0} />
		</Row>
		<Row title="at the maximum">
			<Margin start={150} />
		</Row>
		<Row title="uncontrolled (defaultValue 40), no marks">
			<Slider defaultValue={40} accessibilityLabel="Volume">
				<Slider.Track>
					<Slider.Range />
					<Slider.Thumb />
				</Slider.Track>
			</Slider>
		</Row>
		<Row title="disabled">
			<Margin start={60} disabled />
		</Row>
		<Row title="Slider.Skeleton with Slider.Marks.Skeleton">
			<Slider.Skeleton>
				<Slider.Marks.Skeleton />
			</Slider.Skeleton>
		</Row>
		<Row title="Slider.Skeleton">
			<Slider.Skeleton />
		</Row>
	</main>
);

export default SliderPage;
