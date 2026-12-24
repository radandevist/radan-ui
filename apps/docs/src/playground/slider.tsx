import { Slider } from '@radandevist/radan-ui/slider';
import { useState } from 'react';

import { bool, definePlayground, num, type Values } from './kit';

/** The scale: both ends and the middle. */
const marks = (v: Values) => {
	const [min, max] = [Number(v.min), Number(v.max)];
	return [min, Math.round((min + max) / 2), max];
};

const Example = ({ v }: { v: Values }) => {
	const [n, setN] = useState(60);
	const [min, max] = [Number(v.min), Number(v.max)];
	return (
		<div className="w-full max-w-sm">
			<p className="mb-1 text-center text-2xl font-semibold tabular-nums">{Math.min(max, Math.max(min, n))}</p>
			<Slider
				value={Math.min(max, Math.max(min, n))}
				onValueChange={setN}
				min={min}
				max={max}
				step={Number(v.step)}
				disabled={v.disabled === true}
				accessibilityLabel="Volume"
			>
				<Slider.Track>
					<Slider.Range />
					<Slider.Thumb />
				</Slider.Track>
				{v['Slider.Marks'] === true && (
					<Slider.Marks>
						{marks(v).map((x) => (
							<Slider.Mark key={x} value={x} major>
								{String(x)}
							</Slider.Mark>
						))}
					</Slider.Marks>
				)}
			</Slider>
		</div>
	);
};

export default definePlayground({
	webOnly: ['name', 'aria-labelledby'],
	extra: [
		{
			name: 'accessibilityLabelledBy',
			type: 'string',
			text: 'The `nativeID` of a visible label `Text`, read as the name of the slider (Android). The web takes `aria-labelledby`.',
			platform: 'native',
		},
	],
	controls: {
		min: num(0, 0, 50),
		max: num(100, 60, 200),
		step: num(1, 1, 25),
		disabled: bool(),
		'Slider.Marks': bool(),
	},
	view: (v) => <Example v={v} />,
	code: (v, attrs) =>
		`import { Slider } from '@radandevist/radan-ui/slider';\n\n<Slider value={volume} onValueChange={setVolume}${attrs(['min', 'max', 'step', 'disabled'])}>\n  <Slider.Track>\n    <Slider.Range />\n    <Slider.Thumb />\n  </Slider.Track>${
			v['Slider.Marks']
				? `\n  <Slider.Marks>\n${marks(v)
						.map((x) => `    <Slider.Mark value={${x}} major>${x}</Slider.Mark>`)
						.join('\n')}\n  </Slider.Marks>`
				: ''
		}\n</Slider>`,
});
