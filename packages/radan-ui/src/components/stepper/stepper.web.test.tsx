// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { useHold } from './stepper.typing';
import { Stepper } from './stepper.web';

// A React warning (an update during render, say) fails the test.
beforeEach(() => {
	vi.spyOn(console, 'error').mockImplementation((...args) => {
		throw new Error(`console.error: ${args.join(' ')}`);
	});
});
afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
});

const Demo = ({
	start = 3,
	min = 1,
	max = 5,
	step,
	disabled,
}: {
	start?: number;
	min?: number;
	max?: number;
	step?: number;
	disabled?: boolean;
}) => {
	const [n, setN] = useState(start);
	return (
		<Stepper value={n} onValueChange={setN} min={min} max={max} step={step} disabled={disabled}>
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
	fireEvent.focus(field());
	fireEvent.change(field(), { target: { value: '99' } });
	expect(field().value).toBe('99');
	fireEvent.blur(field());
	expect(field().value).toBe('5');
	fireEvent.focus(field());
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
	fireEvent.focus(field());
	fireEvent.change(field(), { target: { value: 'Infinity' } });
	fireEvent.focus(field());
	fireEvent.change(field(), { target: { value: '1e999' } });
	fireEvent.blur(field());
	expect(field().value).toBe('2'.replace('2', '0'));
	fireEvent.focus(field());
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
	render(<Framed unit="%" />);
	expect(field().value).toBe('1,5');
	fireEvent.focus(field());
	fireEvent.change(field(), { target: { value: '2,5' } });
	expect(field().value).toBe('2,5');
	expect(field().ariaValueNow).toBe('2.5');
	expect(field().getAttribute('aria-valuetext')).toBe('2,5 %');
});

test('a cap (max 100) stops the + and clamps a typed number on blur, not while typing', () => {
	render(<Framed start={99.9} step={0.1} max={100} unit="%" />);
	fireEvent.click(screen.getByRole('button', { name: 'More' }));
	expect(field().value).toBe('100');
	expect(off('More')).toBe(true);
	fireEvent.focus(field());
	fireEvent.change(field(), { target: { value: '250' } });
	expect(field().value).toBe('250');
	expect(field().ariaValueNow).toBe('250');
	fireEvent.blur(field());
	expect(field().value).toBe('100');
});

test("without a step: the value's decimals give it (12,5 -> 12,6; 14 -> 15), nothing snaps", () => {
	render(<Framed start={12.5} />);
	fireEvent.click(screen.getByRole('button', { name: 'More' }));
	expect(field().value).toBe('12,6');
	fireEvent.focus(field());
	fireEvent.change(field(), { target: { value: '2,5' } });
	fireEvent.blur(field());
	expect(field().value).toBe('2,5');
	fireEvent.focus(field());
	fireEvent.change(field(), { target: { value: '14' } });
	fireEvent.blur(field());
	fireEvent.click(screen.getByRole('button', { name: 'More' }));
	expect(field().value).toBe('15');
	expect(field().inputMode).toBe('decimal');
});

test('invalid keeps the typed text on blur (no clamp, no reset)', () => {
	const Probe = ({ invalid }: { invalid: boolean }) => {
		const [n, setN] = useState(5);
		return (
			<Stepper value={n} onValueChange={setN} max={10} onInvalid={() => {}}>
				<Stepper.Value accessibilityLabel="Quantity" invalid={invalid} />
			</Stepper>
		);
	};
	const { rerender } = render(<Probe invalid />);
	fireEvent.focus(field());
	fireEvent.change(field(), { target: { value: '250' } });
	fireEvent.focus(field());
	fireEvent.change(field(), { target: { value: 'abc' } });
	fireEvent.blur(field());
	expect(field().value).toBe('abc');
	expect(field().getAttribute('aria-invalid')).toBe('true');
	// the mark is lifted while unfocused: the held value shows (the form owns what it accepted)
	rerender(<Probe invalid={false} />);
	expect(field().value).toBe('250');
});

test('input props pass through and compose: id, describedby, placeholder, name, ref, onBlur, onKeyDown, sanitize', () => {
	const seen: string[] = [];
	let node: HTMLInputElement | null = null;
	const Probe = () => {
		const [n, setN] = useState(3);
		return (
			<Stepper value={n} onValueChange={setN} min={1} sanitize={(t) => t.replace(/\D/g, '')}>
				<Stepper.Value
					accessibilityLabel="Quantity"
					id="qty"
					name="qty"
					placeholder="1"
					aria-describedby="err"
					inputMode="numeric"
					ref={(el) => {
						node = el;
					}}
					onBlur={() => seen.push('blur')}
					onKeyDown={(e) => seen.push(e.key)}
				/>
			</Stepper>
		);
	};
	render(<Probe />);
	const el = field();
	expect([el.id, el.name, el.placeholder, el.getAttribute('aria-describedby'), el.inputMode]).toEqual([
		'qty',
		'qty',
		'1',
		'err',
		'numeric',
	]);
	expect(node).toBe(el);
	fireEvent.keyDown(el, { key: 'ArrowUp' });
	expect(el.value).toBe('4');
	fireEvent.keyDown(el, { key: 'Enter' });
	fireEvent.change(el, { target: { value: '1a2' } });
	expect(el.value).toBe('12');
	fireEvent.blur(el);
	expect(seen).toEqual(['ArrowUp', 'Enter', 'blur']);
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
	fireEvent.focus(field());
	fireEvent.change(field(), { target: { value: 'abc' } });
	fireEvent.focus(field());
	fireEvent.change(field(), { target: { value: 'Infinity' } });
	fireEvent.focus(field());
	fireEvent.change(field(), { target: { value: '' } });
	expect(calls).toEqual(['invalid', 'invalid', 'empty']);
	fireEvent.blur(field());
	expect(field().value).toBe('');
	expect(field().getAttribute('aria-valuenow')).toBeNull();
	fireEvent.click(screen.getByRole('button', { name: 'More' }));
	expect(field().value).toBe('0.1');
});

test('an empty value (NaN) disables the decrement; the increment starts it at the minimum (#133)', () => {
	render(<Demo start={Number.NaN} />);
	expect(off('Less')).toBe(true);
	fireEvent.click(screen.getByRole('button', { name: 'Less' }));
	expect(field().value).toBe('');
	fireEvent.click(screen.getByRole('button', { name: 'More' }));
	expect(field().value).toBe('1');
});

test('the frame skeleton is one aria-hidden bone', () => {
	const { container } = render(<Stepper.Skeleton.Frame />);
	expect(container.querySelectorAll('[aria-hidden]').length).toBe(1);
});

test('a kept invalid text clears when a button sets the value, and when the invalid mark is lifted', () => {
	const Probe = ({ invalid, start = 5 }: { invalid: boolean; start?: number }) => {
		const [n, setN] = useState(start);
		return (
			<Stepper value={n} onValueChange={setN} max={10}>
				<Stepper.Value accessibilityLabel="Quantity" invalid={invalid} />
				<Stepper.Increment accessibilityLabel="More" />
			</Stepper>
		);
	};
	const { rerender } = render(<Probe invalid />);
	fireEvent.focus(field());
	fireEvent.focus(field());
	fireEvent.change(field(), { target: { value: 'abc' } });
	fireEvent.blur(field());
	expect(field().value).toBe('abc');
	fireEvent.click(screen.getByRole('button', { name: 'More' }));
	rerender(<Probe invalid={false} />);
	expect(field().value).toBe('6');
	// invalid text, nothing else changes, the mark is lifted
	fireEvent.focus(field());
	fireEvent.focus(field());
	fireEvent.change(field(), { target: { value: 'abc' } });
	fireEvent.blur(field());
	rerender(<Probe invalid={false} />);
	expect(field().value).toBe('6');
});

test('an outside value change (form reset) shows through a kept text while unfocused', () => {
	const Reset = ({ value }: { value: number }) => (
		<Stepper value={value} onValueChange={() => {}}>
			<Stepper.Value accessibilityLabel="Quantity" invalid />
		</Stepper>
	);
	const { rerender } = render(<Reset value={5} />);
	fireEvent.focus(field());
	fireEvent.focus(field());
	fireEvent.change(field(), { target: { value: '7' } });
	fireEvent.blur(field());
	expect(field().value).toBe('7');
	rerender(<Reset value={2} />);
	expect(field().value).toBe('2');
});

const press = (name: string) =>
	fireEvent.pointerDown(screen.getByRole('button', { name }), { button: 0, pointerType: 'mouse' });
const release = (name: string) => {
	fireEvent.pointerUp(screen.getByRole('button', { name }));
	fireEvent.click(screen.getByRole('button', { name }), { detail: 1 });
};

test('a pointer press at the bound does not focus the field; a key press does', () => {
	render(<Demo start={2} />);
	press('Less');
	release('Less');
	expect(field().value).toBe('1');
	expect(document.activeElement).not.toBe(field());
	cleanup();
	render(<Demo start={2} />);
	fireEvent.click(screen.getByRole('button', { name: 'Less' }), { detail: 0 });
	expect(field().value).toBe('1');
	expect(document.activeElement).toBe(field());
});

test('a tap is exactly one step; a hold repeats with shrinking gaps, stops on release and at the bound', () => {
	vi.useFakeTimers();
	try {
		render(<Demo start={1} min={0} max={50} />);
		press('More');
		expect(field().value).toBe('2');
		act(() => vi.advanceTimersByTime(399));
		expect(field().value).toBe('2');
		act(() => vi.advanceTimersByTime(1));
		expect(field().value).toBe('3');
		act(() => vi.advanceTimersByTime(150));
		expect(field().value).toBe('4');
		act(() => vi.advanceTimersByTime(1000));
		const mid = Number(field().value);
		expect(mid).toBeGreaterThan(10);
		release('More');
		expect(field().value).toBe(String(mid));
		act(() => vi.advanceTimersByTime(5000));
		expect(field().value).toBe(String(mid));
		press('More');
		act(() => vi.advanceTimersByTime(10_000));
		expect(field().value).toBe('50');
		expect(off('More')).toBe(true);
		expect(document.activeElement).not.toBe(field());
	} finally {
		vi.useRealTimers();
	}
});

const touchDown = (name: string) =>
	fireEvent.pointerDown(screen.getByRole('button', { name }), { button: 0, pointerType: 'touch' });
const btn = (name: string) => screen.getByRole('button', { name });
const timed = (run: () => void) => {
	vi.useFakeTimers();
	try {
		run();
	} finally {
		vi.useRealTimers();
	}
};

test('touch: a press cancelled by a scroll never steps; a tap steps once on its click; a touch hold repeats without a step on click', () => {
	timed(() => {
		render(<Demo start={1} min={0} max={50} />);
		touchDown('More');
		act(() => vi.advanceTimersByTime(100));
		fireEvent.pointerCancel(btn('More'));
		act(() => vi.advanceTimersByTime(2000));
		expect(field().value).toBe('1');
		touchDown('More');
		fireEvent.pointerUp(btn('More'));
		fireEvent.click(btn('More'), { detail: 1 });
		expect(field().value).toBe('2');
		touchDown('More');
		expect(field().value).toBe('2');
		act(() => vi.advanceTimersByTime(400));
		expect(field().value).toBe('3');
		fireEvent.pointerUp(btn('More'));
		fireEvent.click(btn('More'), { detail: 1 });
		expect(field().value).toBe('3');
	});
});

test.each(['pointerCancel', 'pointerLeave', 'blur'] as const)('a hold stops on %s', (kind) => {
	timed(() => {
		render(<Demo start={1} min={0} max={50} />);
		press('More');
		act(() => vi.advanceTimersByTime(1000));
		const at = field().value;
		expect(Number(at)).toBeGreaterThan(3);
		fireEvent[kind](btn('More'));
		act(() => vi.advanceTimersByTime(3000));
		expect(field().value).toBe(at);
	});
});

test('a hold leaves no timer on unmount and stops when the stepper is disabled', () => {
	timed(() => {
		const { unmount } = render(<Demo start={1} min={0} max={50} />);
		press('More');
		expect(vi.getTimerCount()).toBe(1);
		unmount();
		expect(vi.getTimerCount()).toBe(0);
		const { rerender } = render(<Demo start={1} min={0} max={50} />);
		press('More');
		act(() => vi.advanceTimersByTime(1000));
		rerender(<Demo start={1} min={0} max={50} disabled />);
		expect(vi.getTimerCount()).toBe(0);
	});
});

test('the context menu is blocked after a touch press only', () => {
	render(<Demo />);
	expect(fireEvent.contextMenu(btn('More'))).toBe(true);
	touchDown('More');
	expect(fireEvent.contextMenu(btn('More'))).toBe(false);
});

test('a click with detail > 0 and no pointerdown (assistive tech) steps once', () => {
	render(<Demo start={2} />);
	fireEvent.click(btn('More'), { detail: 1 });
	expect(field().value).toBe('3');
	press('More');
	release('More');
	expect(field().value).toBe('4');
});

test('useHold: a hold that ends at the bound (off) forgets its repeat, so the next press-less activation steps', () => {
	vi.useFakeTimers();
	try {
		const { result, rerender } = renderHook(({ off }) => useHold(() => false, off), { initialProps: { off: false } });
		act(() => result.current.start(false));
		act(() => vi.advanceTimersByTime(400));
		rerender({ off: true });
		rerender({ off: false });
		expect(result.current.repeated()).toBe(false);
	} finally {
		vi.useRealTimers();
	}
});

test('the frame and its skeleton are 44 px on a phone, 40 px from md', () => {
	const { container } = render(<Framed />);
	const frame = container.querySelector('[data-slot="stepper-frame"]')!;
	expect(frame.classList.contains('h-11') && frame.classList.contains('md:h-10')).toBe(true);
	expect(frame.classList.contains('h-9') || frame.classList.contains('max-md:h-11')).toBe(false);
	const bone = render(<Stepper.Skeleton.Frame />).container.firstElementChild!.firstElementChild!;
	expect(bone.classList.contains('h-11') && bone.classList.contains('md:h-10')).toBe(true);
});
