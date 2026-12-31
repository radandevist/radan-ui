// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Profiler, useState } from 'react';
import { afterEach, expect, test, vi } from 'vitest';

import { Checkbox } from './checkbox.web';

afterEach(cleanup);

test('is a checkbox named by accessibilityLabel; a press ticks it, uncontrolled', () => {
	const onCheckedChange = vi.fn<(checked: boolean) => void>();
	render(<Checkbox accessibilityLabel="Select row" onCheckedChange={onCheckedChange} />);
	const box = screen.getByRole('checkbox', { name: 'Select row' });
	expect(box.getAttribute('aria-checked')).toBe('false');
	fireEvent.click(box);
	expect(box.getAttribute('aria-checked')).toBe('true');
	expect(onCheckedChange).toHaveBeenCalledWith(true);
	expect(box.querySelector('svg')).not.toBeNull();
});

test('controlled: it shows `checked` and only asks for the change', () => {
	const onCheckedChange = vi.fn<(checked: boolean) => void>();
	render(<Checkbox checked={false} accessibilityLabel="x" onCheckedChange={onCheckedChange} />);
	const box = screen.getByRole('checkbox');
	fireEvent.click(box);
	expect(onCheckedChange).toHaveBeenCalledWith(true);
	expect(box.getAttribute('aria-checked')).toBe('false');
});

test('indeterminate is mixed, with a dash instead of a tick', () => {
	render(<Checkbox indeterminate accessibilityLabel="All" />);
	const box = screen.getByRole('checkbox');
	expect(box.getAttribute('aria-checked')).toBe('mixed');
	expect(box.querySelector('path')?.getAttribute('d')).toBe('M6 12h12');
});

test('disabled and read only ignore a press; read only keeps its value readable at full strength', () => {
	const onCheckedChange = vi.fn<(checked: boolean) => void>();
	render(
		<>
			<Checkbox disabled accessibilityLabel="off" onCheckedChange={onCheckedChange} />
			<Checkbox readOnly defaultChecked accessibilityLabel="ro" onCheckedChange={onCheckedChange} />
		</>,
	);
	const [off, readOnly] = screen.getAllByRole('checkbox');
	fireEvent.click(off!);
	fireEvent.click(readOnly!);
	expect(onCheckedChange).not.toHaveBeenCalled();
	expect(off!.className).toContain('data-disabled:opacity-50');
	expect(readOnly!.getAttribute('aria-readonly')).toBe('true');
	expect(readOnly!.getAttribute('aria-checked')).toBe('true');
	expect(readOnly!.hasAttribute('data-disabled')).toBe(false);
});

test('invalid sets aria-invalid, and className is added', () => {
	render(<Checkbox invalid accessibilityLabel="x" className="mt-2" />);
	const box = screen.getByRole('checkbox');
	expect(box.getAttribute('aria-invalid')).toBe('true');
	expect(box.className).toContain('mt-2');
});

test('extra attributes reach the box (data-*, aria-describedby), the id the input', () => {
	const { container } = render(<Checkbox accessibilityLabel="x" id="a" data-testid="t" aria-describedby="d" />);
	const box = screen.getByRole('checkbox');
	// Base UI puts `id` on the hidden input, so `<label htmlFor="a">` works.
	expect(container.querySelector('input')?.id).toBe('a');
	expect(box.getAttribute('data-testid')).toBe('t');
	expect(box.getAttribute('aria-describedby')).toBe('d');
});

test('in a native form it submits name and value when ticked, nothing when not', () => {
	const { container } = render(
		<form>
			<Checkbox name="terms" value="yes" defaultChecked accessibilityLabel="a" />
			<Checkbox name="news" accessibilityLabel="b" />
		</form>,
	);
	const data = new FormData(container.querySelector('form')!);
	expect(data.get('terms')).toBe('yes');
	expect(data.get('news')).toBeNull();
});

test('Checkbox.Field links the label and the description to the box; a press on the label ticks it', () => {
	render(
		<Checkbox.Field>
			<Checkbox />
			<Checkbox.Label>Send me news</Checkbox.Label>
			<Checkbox.Description>One mail a month.</Checkbox.Description>
		</Checkbox.Field>,
	);
	const box = screen.getByRole('checkbox', { name: 'Send me news', description: 'One mail a month.' });
	fireEvent.click(screen.getByText('Send me news'));
	expect(box.getAttribute('aria-checked')).toBe('true');
});

test('Checkbox.Field passes disabled, invalid and name to the box', () => {
	const { container } = render(
		<Checkbox.Field disabled invalid name="n">
			<Checkbox defaultChecked />
			<Checkbox.Label>Label</Checkbox.Label>
		</Checkbox.Field>,
	);
	const box = screen.getByRole('checkbox');
	expect(box.getAttribute('aria-disabled')).toBe('true');
	expect(box.hasAttribute('data-invalid')).toBe(true);
	expect(container.querySelector('input[name="n"]')).not.toBeNull();
});

test('the skeleton is the same 16 px box', () => {
	const { container } = render(<Checkbox.Skeleton />);
	expect(container.firstElementChild?.className).toContain('size-4');
});

// 100 rows, each keeping its own state: a press re-renders that row only (the other 99 commit nothing). With the
// selection kept in the parent, every row re-renders, as for any React list: memoise the rows. The touch band, the
// fieldset and the form reset are checked in a browser (apps/catalog/tests/checkbox-switch.spec.ts).
test('in a list of 100 rows that own their state, a press re-renders one row', () => {
	const commits = new Map<number, number>();
	const Row = ({ index }: { index: number }) => (
		<Profiler id={String(index)} onRender={() => commits.set(index, (commits.get(index) ?? 0) + 1)}>
			<Checkbox accessibilityLabel={`Row ${index}`} />
		</Profiler>
	);
	const List = () => {
		const [rows] = useState(() => Array.from({ length: 100 }, (_, index) => index));
		return rows.map((index) => <Row key={index} index={index} />);
	};
	const start = performance.now();
	render(<List />);
	const mountMs = performance.now() - start;
	commits.clear();
	fireEvent.click(screen.getByRole('checkbox', { name: 'Row 50' }));
	expect([...commits.keys()]).toEqual([50]);
	expect(mountMs).toBeLessThan(1500);
});

test('read only: a press on its label changes nothing either', () => {
	render(
		<Checkbox.Field>
			<Checkbox readOnly defaultChecked />
			<Checkbox.Label>Fixed</Checkbox.Label>
		</Checkbox.Field>,
	);
	fireEvent.click(screen.getByText('Fixed'));
	expect(screen.getByRole('checkbox').getAttribute('aria-checked')).toBe('true');
});
