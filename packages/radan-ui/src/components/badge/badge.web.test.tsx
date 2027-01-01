// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, expect, test, vi } from 'vitest';

import { Badge } from './badge.web';

const tones = ['neutral', 'success', 'warning', 'danger', 'info'] as const;

afterEach(cleanup);

test('plain text is wrapped in a cut label with its full text in the title', () => {
	render(<Badge>A very long status name that will not fit</Badge>);
	const label = screen.getByText('A very long status name that will not fit');
	expect(label.className).toContain('truncate');
	expect(label.getAttribute('title')).toBe('A very long status name that will not fit');
});

test('a number is text too', () => {
	render(<Badge tone="info">{12}</Badge>);
	expect(screen.getByText('12').getAttribute('title')).toBe('12');
});

test('neutral by default; each tone has its own classes and a data-tone', () => {
	const { container } = render(
		<>
			{tones.map((tone) => (
				<Badge key={tone} tone={tone}>
					{tone}
				</Badge>
			))}
			<Badge>default</Badge>
		</>,
	);
	const spans = [...container.querySelectorAll<HTMLElement>('[data-slot=badge]')];
	expect(spans.map((span) => span.dataset.tone)).toEqual([
		'neutral',
		'success',
		'warning',
		'danger',
		'info',
		'neutral',
	]);
	expect(new Set(spans.slice(0, 5).map((span) => span.className)).size).toBe(5);
	expect(spans[5]!.className).toBe(spans[0]!.className);
});

test('an icon and a dot are decoration: hidden from screen readers; the text stays the name', () => {
	const { container } = render(
		<Badge tone="success">
			<Badge.Dot />
			<Badge.Icon>
				<svg />
			</Badge.Icon>
			Paid
		</Badge>,
	);
	const hidden = container.querySelectorAll('[aria-hidden=true]');
	expect(hidden).toHaveLength(2);
	expect(container.querySelector('[data-slot=badge]')!.textContent).toBe('Paid');
});

test('an empty child leaves no empty label; rest props reach the span', () => {
	render(
		<Badge data-testid="b" id="x">
			{false}
			{null}
			Open
		</Badge>,
	);
	const badge = screen.getByTestId('b');
	expect(badge.id).toBe('x');
	expect(badge.children).toHaveLength(1);
});

test('the skeleton is a bone as high as the badge', () => {
	const { container } = render(<Badge.Skeleton width="w-20" />);
	const bone = container.firstElementChild!;
	expect(bone.getAttribute('aria-hidden')).toBe('true');
	expect(bone.className).toContain('h-5');
	expect(bone.className).toContain('w-20');
});

test('a badge is not a control: no button, no tab stop', () => {
	render(<Badge>Paid</Badge>);
	expect(screen.queryByRole('button')).toBeNull();
	expect(screen.getByText('Paid').closest('[tabindex]')).toBeNull();
});

test('neighbouring text is ONE label, with the whole text in one title', () => {
	const { container } = render(<Badge>{12} members</Badge>);
	const labels = container.querySelectorAll('[data-slot=badge] > span');
	expect(labels).toHaveLength(1);
	expect(labels[0]!.getAttribute('title')).toBe('12 members');
	expect(labels[0]!.textContent).toBe('12 members');
});

test('two equal pieces stay right after updates, with no key warning', () => {
	const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
	const Counter = () => {
		const [n, setN] = useState(3);
		return (
			<>
				<button type="button" onClick={() => setN((now) => now + 1)}>
					more
				</button>
				<Badge data-testid="b">
					{3} / {n} / {3}
				</Badge>
			</>
		);
	};
	render(<Counter />);
	for (let step = 0; step < 3; step += 1) {
		fireEvent.click(screen.getByText('more'));
		expect(screen.getByTestId('b').textContent).toBe(`3 / ${3 + step + 1} / 3`);
	}
	expect(error).not.toHaveBeenCalled();
	error.mockRestore();
});

test('spaces between a dot and the text make no empty label', () => {
	const { container } = render(
		<Badge>
			<Badge.Dot /> <Badge.Label>Paid</Badge.Label>
		</Badge>,
	);
	expect([...container.querySelectorAll('[data-slot=badge] > span')].map((el) => el.textContent)).toEqual(['', 'Paid']);
	expect(container.querySelectorAll('[title=""]')).toHaveLength(0);
});

test('text given as elements or a fragment is cut inside the pill too, not spilled', () => {
	const { container } = render(
		<Badge>
			<Badge.Dot />
			<>
				<b>Waiting</b> for the supplier
			</>
		</Badge>,
	);
	const pill = container.querySelector('[data-slot=badge]')!;
	const label = [...pill.children].find((child) => child.className.includes('truncate'))!;
	expect(label.textContent).toBe('Waiting for the supplier');
	expect(label.querySelector('b')).not.toBeNull();
	expect(pill.querySelectorAll(':scope > b')).toHaveLength(0);
});

test('the primary tone exists, with its own look', () => {
	const { container } = render(
		<>
			<Badge tone="primary">Full access</Badge>
			<Badge>Other</Badge>
		</>,
	);
	const [primary, neutral] = [...container.querySelectorAll<HTMLElement>('[data-slot=badge]')];
	expect(primary!.dataset.tone).toBe('primary');
	expect(primary!.className).toContain('border-primary');
	expect(primary!.className).not.toBe(neutral!.className);
});

test('the status text can be selected and copied with its row', () => {
	render(<Badge>Paid</Badge>);
	expect(screen.getByText('Paid').closest('[data-slot=badge]')!.className).not.toContain('select-none');
});
