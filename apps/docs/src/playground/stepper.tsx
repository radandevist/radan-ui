import { Stepper } from '@radandevist/radan-ui/stepper';
import { useState } from 'react';

import { bool, definePlayground, num, text, type Values } from './kit';

const Example = ({ v }: { v: Values }) => {
	const [n, setN] = useState(12);
	const frame = v['Stepper.Frame'] === true;
	const unit = String(v['Stepper.Unit']);
	const value = <Stepper.Value accessibilityLabel="Weight" invalid={v['Stepper.Value.invalid'] === true} />;
	const less = <Stepper.Decrement accessibilityLabel="Less" />;
	const more = <Stepper.Increment accessibilityLabel="More" />;
	return (
		<Stepper
			value={n}
			onValueChange={setN}
			step={Number(v.step)}
			min={Number(v.min)}
			max={Number(v.max)}
			disabled={v.disabled === true}
			className={frame ? 'w-48' : ''}
		>
			{frame ? (
				<Stepper.Frame>
					{value}
					{less}
					{more}
					{unit && <Stepper.Unit>{unit}</Stepper.Unit>}
				</Stepper.Frame>
			) : (
				<>
					{less}
					{value}
					{more}
				</>
			)}
		</Stepper>
	);
};

export default definePlayground({
	webOnly: ['aria-labelledby'],
	extra: [
		{
			name: 'accessibilityLabelledBy',
			type: 'string',
			text: 'The `nativeID` of a visible label `Text`, read as the name of the stepper (Android). The web takes `aria-labelledby`.',
			platform: 'native',
		},
	],
	// The most can never be below the least.
	normalize: (v) => ({ ...v, max: Math.max(Number(v.max), Number(v.min)) }),
	controls: {
		step: num(1, 1, 10),
		min: num(0, 0, 50),
		max: num(20, 1, 200),
		disabled: bool(),
		'Stepper.Frame': bool(true),
		'Stepper.Unit': text('kg'),
		'Stepper.Value.invalid': bool(),
	},
	view: (v) => <Example v={v} />,
	code: (v, attrs) => {
		const frame = v['Stepper.Frame'] === true;
		const parts = [
			`<Stepper.Value accessibilityLabel="Weight"${v['Stepper.Value.invalid'] ? ' invalid' : ''} />`,
			'<Stepper.Decrement accessibilityLabel="Less" />',
			'<Stepper.Increment accessibilityLabel="More" />',
		];
		const [value, less, more] = parts;
		const inside = frame
			? [value, less, more, ...(v['Stepper.Unit'] ? [`<Stepper.Unit>${v['Stepper.Unit']}</Stepper.Unit>`] : [])]
			: [less, value, more];
		const pad = frame ? '    ' : '  ';
		return [
			"import { Stepper } from '@radandevist/radan-ui/stepper';",
			'',
			`<Stepper value={weight} onValueChange={setWeight}${attrs(['step', 'min', 'max', 'disabled'])}>`,
			...(frame ? ['  <Stepper.Frame>'] : []),
			...inside.map((x) => pad + x),
			...(frame ? ['  </Stepper.Frame>'] : []),
			'</Stepper>',
		].join('\n');
	},
});
