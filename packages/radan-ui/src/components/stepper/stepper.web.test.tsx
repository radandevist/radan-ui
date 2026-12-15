// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, expect, test } from 'vitest';

import { Stepper, stepperUnit } from './stepper.web';

afterEach(cleanup);

const Demo = ({ start = 3, min = 1, max = 5, step }: { start?: number; min?: number; max?: number; step?: number }) => {
	const [n, setN] = useState(start);
	return (
		<Stepper value={n} onValueChange={setN} min={min} max={max} step={step}>
			<Stepper.Decrement accessibilityLabel="Less" />
			<Stepper.Value accessibilityLabel="Quantity" />
			<Stepper.Increment accessibilityLabel="More" />
		</Stepper>
	);
};
const field = () => {
	const el = screen.getByRole('spinbutton', { name: 'Quantity' });
	if (!(el instanceof HTMLInputElement)) {
		throw new TypeError('not an input');
	}
	return el;
};
const off = (name: string) => screen.getByRole('button', { name }).hasAttribute('disabled');

test('buttons step and disable at the bounds', () => {
	render(<Demo start={4} />);
	fireEvent.click(screen.getByRole('button', { name: 'More' }));
	expect(field().value).toBe('5');
	expect(off('More')).toBe(true);
	fireEvent.click(screen.getByRole('button', { name: 'Less' }));
	expect(field().value).toBe('4');
});

test('minimum disables the decrement', () => {
	render(<Demo start={1} />);
	expect(off('Less')).toBe(true);
});

test('typing clamps the value, an emptied field counts as min and stays empty until blur', () => {
	render(<Demo />);
	fireEvent.change(field(), { target: { value: '99' } });
	expect(field().value).toBe('99');
	fireEvent.blur(field());
	expect(field().value).toBe('5');
	fireEvent.change(field(), { target: { value: '' } });
	expect(field().value).toBe('');
	fireEvent.blur(field());
	expect(field().value).toBe('1');
});

test('arrow keys step; a decimal step has no float noise', () => {
	render(<Demo start={1} min={0} max={2} step={0.1} />);
	fireEvent.keyDown(field(), { key: 'ArrowUp' });
	fireEvent.keyDown(field(), { key: 'ArrowUp' });
	fireEvent.keyDown(field(), { key: 'ArrowUp' });
	expect(field().value).toBe('1.3');
	expect(field().inputMode).toBe('decimal');
});

test('disabled disables all three; the skeleton is aria-hidden bones', () => {
	render(
		<Stepper value={2} onValueChange={() => {}} disabled>
			<Stepper.Decrement accessibilityLabel="Less" />
			<Stepper.Value accessibilityLabel="Quantity" />
			<Stepper.Increment accessibilityLabel="More" />
		</Stepper>,
	);
	expect(screen.getAllByRole('button').every((b) => b.hasAttribute('disabled'))).toBe(true);
	expect(field().disabled).toBe(true);
	cleanup();
	const { container } = render(<Stepper.Skeleton />);
	expect(container.querySelectorAll('[aria-hidden]').length).toBe(3);
});

test('non-power-of-ten steps land on their grid (0.25, 2.5)', () => {
	const { unmount } = render(<Demo start={1} min={0} max={5} step={0.25} />);
	fireEvent.click(screen.getByRole('button', { name: 'More' }));
	expect(field().value).toBe('1.25');
	unmount();
	render(<Demo start={0} min={0} max={20} step={2.5} />);
	for (let i = 0; i < 3; i++) {
		fireEvent.click(screen.getByRole('button', { name: 'More' }));
	}
	expect(field().value).toBe('7.5');
});

test('Infinity and 1e999 are ignored; a typed value snaps to the step on blur', () => {
	render(<Demo start={2} min={0} max={20} step={5} />);
	fireEvent.change(field(), { target: { value: 'Infinity' } });
	fireEvent.change(field(), { target: { value: '1e999' } });
	fireEvent.blur(field());
	expect(field().value).toBe('2'.replace('2', '0'));
	fireEvent.change(field(), { target: { value: '12' } });
	expect(field().value).toBe('12');
	fireEvent.blur(field());
	expect(field().value).toBe('10');
});

test('spinbutton exposes its range, the group its name, focus moves to the value at a bound', () => {
	render(
		<Stepper value={4} onValueChange={() => {}} min={1} max={5} accessibilityLabel="Qty group">
			<Stepper.Decrement accessibilityLabel="Less" />
			<Stepper.Value accessibilityLabel="Quantity" />
			<Stepper.Increment accessibilityLabel="More" />
		</Stepper>,
	);
	const el = field();
	expect([el.ariaValueMin, el.ariaValueMax, el.ariaValueNow]).toEqual(['1', '5', '4']);
	expect(screen.getByRole('group', { name: 'Qty group' })).toBeTruthy();
	cleanup();
	render(<Demo start={4} />);
	screen.getByRole('button', { name: 'More' }).focus();
	fireEvent.click(screen.getByRole('button', { name: 'More' }));
	expect(document.activeElement).toBe(field());
});

const Framed = ({
	start = 1.5,
	unit = '%',
	step,
	max,
}: {
	start?: number;
	unit?: string;
	step?: number;
	max?: number;
}) => {
	const [n, setN] = useState(start);
	return (
		<Stepper value={n} onValueChange={setN} step={step} max={max} format={(v) => String(v).replace('.', ',')}>
			<Stepper.Frame>
				<Stepper.Value accessibilityLabel="Quantity" />
				<Stepper.Decrement accessibilityLabel="Less" />
				<Stepper.Increment accessibilityLabel="More" />
				<Stepper.Unit>{unit}</Stepper.Unit>
			</Stepper.Frame>
		</Stepper>
	);
};

test('French comma: "1,5" parses to 1.5, shows "1,5", valuetext carries the unit', () => {
	render(<Framed {...stepperUnit('%')} />);
	expect(field().value).toBe('1,5');
	fireEvent.change(field(), { target: { value: '2,5' } });
	expect(field().value).toBe('2,5');
	expect(field().ariaValueNow).toBe('2.5');
	expect(field().getAttribute('aria-valuetext')).toBe('2,5 %');
});

test('unit-derived steps and the % cap', () => {
	expect(stepperUnit('Ar')).toEqual({ step: 1 });
	expect(stepperUnit('kg')).toEqual({ step: 0.01 });
	expect(stepperUnit('m³')).toEqual({ step: 0.01 });
	expect(stepperUnit('zz')).toEqual({});
	render(<Framed start={99.9} {...stepperUnit('%')} />);
	expect(off('More')).toBe(false);
	fireEvent.click(screen.getByRole('button', { name: 'More' }));
	expect(field().value).toBe('100');
	expect(off('More')).toBe(true);
	fireEvent.change(field(), { target: { value: '250' } });
	fireEvent.blur(field());
	expect(field().value).toBe('100');
});

test('snap=false keeps the typed precision (2,95 + 0,1 = 3,05); NaN is an empty field; onEmpty and onInvalid', () => {
	const calls: string[] = [];
	const Probe = () => {
		const [n, setN] = useState(2.95);
		return (
			<Stepper
				value={n}
				onValueChange={setN}
				step={0.1}
				snap={false}
				onEmpty={() => {
					calls.push('empty');
					setN(Number.NaN);
				}}
				onInvalid={() => calls.push('invalid')}
			>
				<Stepper.Value accessibilityLabel="Quantity" />
				<Stepper.Increment accessibilityLabel="More" />
			</Stepper>
		);
	};
	render(<Probe />);
	fireEvent.click(screen.getByRole('button', { name: 'More' }));
	expect(field().value).toBe('3.05');
	fireEvent.change(field(), { target: { value: 'abc' } });
	fireEvent.change(field(), { target: { value: 'Infinity' } });
	fireEvent.change(field(), { target: { value: '' } });
	expect(calls).toEqual(['invalid', 'invalid', 'empty']);
	fireEvent.blur(field());
	expect(field().value).toBe('');
	expect(field().getAttribute('aria-valuenow')).toBeNull();
	fireEvent.click(screen.getByRole('button', { name: 'More' }));
	expect(field().value).toBe('0.1');
});

test('the frame skeleton is one aria-hidden bone', () => {
	const { container } = render(<Stepper.Skeleton.Frame />);
	expect(container.querySelectorAll('[aria-hidden]').length).toBe(1);
});
