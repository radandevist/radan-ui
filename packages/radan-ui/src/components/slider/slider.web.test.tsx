// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { percent, snap } from './slider.math';
import { Slider, type SliderProps } from './slider.web';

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

const classes = (el: Element | null | undefined) => el?.getAttribute('class')?.split(' ') ?? [];
const pct = (n: number) => `${n} %`;
const Margin = (props: Partial<SliderProps>) => (
	<Slider accessibilityLabel="Margin" min={0} max={150} step={5} format={pct} {...props}>
		<Slider.Track>
			<Slider.Range />
			<Slider.Thumb />
		</Slider.Track>
		<Slider.Marks>
			<Slider.Mark value={0} major>
				0
			</Slider.Mark>
			<Slider.Mark value={10} />
			<Slider.Mark value={75} major>
				75
			</Slider.Mark>
			<Slider.Mark value={150} major>
				150
			</Slider.Mark>
		</Slider.Marks>
	</Slider>
);
const thumb = () => screen.getByRole('slider', { name: 'Margin' });
const key = (k: string) => fireEvent.keyDown(thumb(), { key: k });

test('the parts render: root, 44 px track around the bar, range, round thumb; the slider is a named range input', () => {
	const { container } = render(<Margin defaultValue={100} />);
	expect(classes(container.querySelector('[data-slot="slider"]'))).toEqual(expect.arrayContaining(['w-full', 'px-4']));
	const control = container.querySelector('[data-slot="slider"] > div');
	expect(classes(control)).toEqual(expect.arrayContaining(['h-11', 'touch-none']));
	const bar = control?.firstElementChild;
	expect(classes(bar)).toEqual(expect.arrayContaining(['h-1.5', 'rounded-full', 'bg-border']));
	expect(classes(container.querySelector('.bg-status-success'))).toEqual(
		expect.arrayContaining(['h-full', 'rounded-full']),
	);
	expect(classes(container.querySelector('.size-6'))).toEqual(
		expect.arrayContaining(['rounded-full', 'bg-foreground', 'ring-status-success/30']),
	);
	// Keyboard focus: the library's solid ring colour, as an outline 4 px off the thumb, outside the 4 px halo.
	expect(classes(container.querySelector('.size-6'))).toEqual(
		expect.arrayContaining([
			'has-[:focus-visible]:outline-2',
			'has-[:focus-visible]:outline-offset-4',
			'has-[:focus-visible]:outline-ring',
		]),
	);
	expect(thumb()?.getAttribute('type')).toBe('range');
	expect(thumb()?.getAttribute('aria-valuenow')).toBe('100');
	expect(thumb()?.getAttribute('min')).toBe('0');
	expect(thumb()?.getAttribute('max')).toBe('150');
});

test('a11y: aria-valuetext is the formatted value; aria-labelledby names it instead of a label', () => {
	render(<Margin defaultValue={100} />);
	expect(thumb()?.getAttribute('aria-valuetext')).toBe('100 %');
	cleanup();
	render(
		<>
			<span id="lbl">Marge</span>
			<Margin accessibilityLabel={undefined} aria-labelledby="lbl" defaultValue={20} />
		</>,
	);
	expect(screen.getByRole('slider', { name: 'Marge' })?.getAttribute('aria-valuetext')).toBe('20 %');
});

test('keyboard: arrows one step, Page Up / Down ten steps, Home / End the bounds; each one commits', () => {
	const onValueChange = vi.fn<(value: number) => void>();
	const onValueCommitted = vi.fn<(value: number) => void>();
	render(<Margin defaultValue={100} onValueChange={onValueChange} onValueCommitted={onValueCommitted} />);
	key('ArrowRight');
	expect(onValueChange).toHaveBeenLastCalledWith(105);
	expect(onValueCommitted).toHaveBeenLastCalledWith(105);
	key('ArrowLeft');
	key('ArrowDown');
	expect(onValueChange).toHaveBeenLastCalledWith(95);
	key('PageUp');
	expect(onValueChange).toHaveBeenLastCalledWith(145);
	key('PageDown');
	expect(onValueChange).toHaveBeenLastCalledWith(95);
	key('End');
	expect(onValueChange).toHaveBeenLastCalledWith(150);
	key('Home');
	expect(onValueChange).toHaveBeenLastCalledWith(0);
	expect(onValueCommitted).toHaveBeenLastCalledWith(0);
	expect(thumb()?.getAttribute('aria-valuetext')).toBe('0 %');
});

test('controlled: the value is the caller’s; a change is offered, shown only once the caller takes it', () => {
	const onValueChange = vi.fn<(value: number) => void>();
	render(<Margin value={50} onValueChange={onValueChange} />);
	key('ArrowRight');
	expect(onValueChange).toHaveBeenLastCalledWith(55);
	expect(thumb()?.getAttribute('aria-valuenow')).toBe('50');
	cleanup();
	const Owner = () => {
		const [n, setN] = useState(50);
		return <Margin value={n} onValueChange={setN} />;
	};
	render(<Owner />);
	key('ArrowRight');
	expect(thumb()?.getAttribute('aria-valuenow')).toBe('55');
});

test('step snapping: a value off the grid lands on it; decimals without float noise', () => {
	expect(snap(102, 0, 150, 5)).toBe(100);
	expect(snap(103, 0, 150, 5)).toBe(105);
	expect(snap(160, 0, 150, 5)).toBe(150);
	expect(snap(-3, 0, 150, 5)).toBe(0);
	expect(snap(0.30000000000000004, 0, 1, 0.1)).toBe(0.3);
	expect(snap(7, 2, 20, 5)).toBe(7); // the grid starts at min: 2, 7, 12…
	render(<Margin defaultValue={0} step={0.1} max={1} />);
	key('ArrowRight');
	key('ArrowRight');
	key('ArrowRight');
	expect(thumb()?.getAttribute('aria-valuenow')).toBe('0.3');
});

test('marks sit at their value’s percent of min..max; major ticks are taller; labels are tabular and muted; hidden from AT', () => {
	const { container } = render(<Margin defaultValue={100} />);
	const marks = container.querySelector('[data-slot="slider-marks"]');
	expect(marks?.getAttribute('aria-hidden')).toBe('true');
	expect(classes(marks)).toEqual(expect.arrayContaining(['pointer-events-none', '-mt-2', 'h-7']));
	const lefts = [...container.querySelectorAll<HTMLElement>('[data-slot="slider-mark"]')].map((m) => m.style.left);
	expect(lefts).toEqual(['0%', '6.66667%', '50%', '100%']);
	const [zero, ten] = container.querySelectorAll('[data-slot="slider-mark"]');
	expect(classes(zero?.firstElementChild)).toEqual(expect.arrayContaining(['h-2.5', 'w-0.5']));
	expect(classes(ten?.firstElementChild)).toEqual(expect.arrayContaining(['h-1.5', 'w-px']));
	expect(ten?.querySelector('span')).toBeNull();
	expect(classes(screen.getByText('75'))).toEqual(
		expect.arrayContaining(['text-xs', 'text-muted-foreground', 'tabular-nums']),
	);
	expect(percent(200, 0, 150)).toBe(100);
	expect(percent(5, 5, 5)).toBe(0);
});

test('disabled: the input is disabled and the root dimmed', () => {
	const { container } = render(<Margin defaultValue={10} disabled />);
	expect(thumb().hasAttribute('disabled')).toBe(true);
	expect(container.querySelector('[data-slot="slider"]')?.hasAttribute('data-disabled')).toBe(true);
	expect(classes(container.querySelector('[data-slot="slider"]'))).toEqual(
		expect.arrayContaining(['data-disabled:opacity-50']),
	);
});

test('name: the value goes to the form', () => {
	const { container } = render(
		<form>
			<Margin defaultValue={30} name="margin" />
		</form>,
	);
	expect(new FormData(container.querySelector('form') ?? undefined).get('margin')).toBe('30');
});

test('skeleton: the same box (padding, 44 px track), bar + thumb bones, the marks’ box with a label line', () => {
	const { container } = render(
		<Slider.Skeleton>
			<Slider.Marks.Skeleton />
		</Slider.Skeleton>,
	);
	const root = container.firstElementChild;
	expect(classes(root)).toEqual(expect.arrayContaining(['w-full', 'px-4']));
	expect(classes(root?.firstElementChild)).toEqual(expect.arrayContaining(['h-11']));
	const bones = container.querySelectorAll('[aria-hidden]');
	expect(bones).toHaveLength(3);
	expect(classes(bones[0])).toEqual(expect.arrayContaining(['h-1.5', 'w-full', 'rounded-full']));
	expect(classes(bones[1])).toEqual(expect.arrayContaining(['size-6', 'rounded-full']));
	expect(classes(root?.lastElementChild)).toEqual(expect.arrayContaining(['-mt-2', 'h-7']));
});
