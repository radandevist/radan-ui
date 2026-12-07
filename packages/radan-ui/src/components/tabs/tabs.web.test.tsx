// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, expect, test, vi } from 'vitest';

import { Tabs } from './tabs.web';
import type { TabsVariant } from './tabs.web';

afterEach(cleanup);

/** The i-th tab, or a failure: indexed access may be undefined. */
const tabAt = (i: number, from: HTMLElement[] = screen.getAllByRole('tab')) => {
	const el = from[i];
	if (!el) {
		throw new TypeError(`no tab ${i}`);
	}
	return el;
};

const Demo = ({ variant, onChange }: { variant?: TabsVariant; onChange?: (v: string) => void }) => {
	const [value, setValue] = useState('a');
	return (
		<Tabs
			value={value}
			onValueChange={(v: string) => {
				setValue(v);
				onChange?.(v);
			}}
		>
			<Tabs.List variant={variant} aria-label="Phases">
				<Tabs.Tab value="a">
					Open<Tabs.Count>3</Tabs.Count>
				</Tabs.Tab>
				<Tabs.Tab value="b">
					Done<Tabs.Count>0</Tabs.Count>
				</Tabs.Tab>
				<Tabs.Tab value="c">Late</Tabs.Tab>
			</Tabs.List>
		</Tabs>
	);
};

test('roles: tablist, tabs, aria-selected, no aria-controls without a panel', () => {
	render(<Demo />);
	expect(screen.getByRole('tablist', { name: 'Phases' })).toBeTruthy();
	const tabs = screen.getAllByRole('tab');
	expect(tabs).toHaveLength(3);
	expect(tabAt(0).getAttribute('aria-selected')).toBe('true');
	expect(tabAt(1).getAttribute('aria-selected')).toBe('false');
	expect(tabs.some((t) => t.hasAttribute('aria-controls'))).toBe(false);
});

test('a click picks a tab', () => {
	const onChange = vi.fn<(v: string) => void>();
	render(<Demo onChange={onChange} />);
	fireEvent.click(screen.getByRole('tab', { name: /Late/ }));
	expect(onChange).toHaveBeenCalledWith('c');
	expect(screen.getByRole('tab', { name: /Late/ }).hasAttribute('data-active')).toBe(true);
});

test('keyboard: an arrow moves focus without picking (activateOnFocus off)', async () => {
	const onChange = vi.fn<(v: string) => void>();
	render(<Demo onChange={onChange} />);
	const [a, b] = [tabAt(0), tabAt(1)];
	a.focus();
	fireEvent.keyDown(a, { key: 'ArrowRight' });
	await waitFor(() => expect(document.activeElement).toBe(b));
	expect(onChange).not.toHaveBeenCalled();
});

test('activateOnFocus: an arrow picks the tab it moves to', async () => {
	const onChange = vi.fn<(v: string) => void>();
	render(
		<Tabs defaultValue="a" onValueChange={onChange}>
			<Tabs.List activateOnFocus>
				<Tabs.Tab value="a">A</Tabs.Tab>
				<Tabs.Tab value="b">B</Tabs.Tab>
			</Tabs.List>
		</Tabs>,
	);
	const a = tabAt(0);
	a.focus();
	fireEvent.keyDown(a, { key: 'ArrowRight' });
	await waitFor(() => expect(onChange).toHaveBeenCalledWith('b', expect.anything()));
});

test('the variant reaches the tabs by context, default underline', () => {
	const { rerender } = render(<Demo />);
	expect(screen.getByRole('tablist').dataset.variant).toBe('underline');
	expect(tabAt(0).className).toContain('h-11');
	rerender(<Demo variant="segmented" />);
	expect(screen.getByRole('tablist').dataset.variant).toBe('segmented');
	for (const tab of screen.getAllByRole('tab')) {
		expect(tab.className).toContain('h-10');
		expect(tab.className).not.toContain('h-11');
	}
});

test('the count renders what it is given (0 too); no Tabs.Count, no count', () => {
	render(<Demo />);
	const counts = [...document.querySelectorAll('[data-slot="tabs-count"]')].map((c) => c.textContent);
	expect(counts).toEqual(['3', '0']);
	expect(tabAt(2).querySelector('[data-slot="tabs-count"]')).toBeNull();
});

test.each(['underline', 'segmented'] as const)(
	'a tab as a link (%s): href kept, tab semantics, picks on click',
	async (variant) => {
		const onChange = vi.fn<(v: string) => void>();
		render(
			<Tabs value="a" onValueChange={onChange}>
				<Tabs.List variant={variant}>
					<Tabs.Tab value="a" render={<a href="/a" />}>
						A
					</Tabs.Tab>
					<Tabs.Tab value="b" render={<a href="/b" />}>
						B
					</Tabs.Tab>
				</Tabs.List>
			</Tabs>,
		);
		const [a, b] = [tabAt(0), tabAt(1)];
		expect(b.tagName).toBe('A');
		expect(b.getAttribute('href')).toBe('/b');
		expect(a.getAttribute('aria-selected')).toBe('true');
		expect(a.hasAttribute('data-active')).toBe(true);
		// The same look as a button tab of that variant.
		expect(b.className).toContain(variant === 'segmented' ? 'h-10' : 'h-11');
		a.focus();
		fireEvent.keyDown(a, { key: 'ArrowRight' });
		await waitFor(() => expect(document.activeElement).toBe(b));
		fireEvent.click(b);
		expect(onChange).toHaveBeenCalledWith('b', expect.anything());
	},
);

test('a button tab is a real button, a link tab is not', () => {
	render(
		<Tabs defaultValue="a">
			<Tabs.List>
				<Tabs.Tab value="a">A</Tabs.Tab>
				<Tabs.Tab value="b" render={<a href="/b" />}>
					B
				</Tabs.Tab>
			</Tabs.List>
		</Tabs>,
	);
	const [a, b] = [tabAt(0), tabAt(1)];
	expect(a.tagName).toBe('BUTTON');
	expect(b.tagName).toBe('A');
});

test('a panel shows its tab and links it with aria-controls', () => {
	render(
		<Tabs defaultValue="a">
			<Tabs.List>
				<Tabs.Tab value="a">A</Tabs.Tab>
			</Tabs.List>
			<Tabs.Panel value="a">Body</Tabs.Panel>
		</Tabs>,
	);
	expect(screen.getByRole('tabpanel').textContent).toBe('Body');
	expect(screen.getByRole('tab').getAttribute('aria-controls')).toBe(screen.getByRole('tabpanel').id);
});

const skeletonOf = (variant: TabsVariant) =>
	render(
		<Tabs.List.Skeleton variant={variant} label="Loading">
			<Tabs.Tab.Skeleton>
				<Tabs.Tab.Label.Skeleton />
				<Tabs.Count.Skeleton />
			</Tabs.Tab.Skeleton>
		</Tabs.List.Skeleton>,
	);

test.each([
	['underline', 'h-11', 'border-b-2'],
	['segmented', 'h-10', 'rounded-[9px]'],
] as const)('skeleton %s: the real tab box, text bone in an h-lh line box, announced busy', (variant, height, mark) => {
	const { container } = skeletonOf(variant);
	expect(screen.getByRole('status').textContent).toBe('Loading');
	expect(container.querySelector('[aria-busy]')).toBeTruthy();
	const box = container.querySelector(`.${CSS.escape(height)}`)!;
	expect(box.className).toContain(mark);
	const line = box.querySelector('.h-lh')!;
	expect(line.querySelector('[aria-hidden]')).toBeTruthy();
	// Same box as the real tab.
	const real = tabAt(0, render(<Demo variant={variant} />).getAllByRole('tab'));
	expect(real.className).toContain(height);
	expect(real.className).toContain(mark);
});

test.each(['underline', 'segmented'] as const)('skeleton %s: the list lays out like the real list', (variant) => {
	const real = render(<Demo variant={variant} />).getByRole('tablist');
	const { container } = skeletonOf(variant);
	const bar = container.querySelector('[aria-busy]');
	expect(bar).toBeTruthy();
	const have = new Set(bar?.className.split(' '));
	// Every class of the real bar is on the skeleton bar, and the column BoneRegion adds is gone.
	for (const name of real.className.split(' ')) {
		expect([...have]).toContain(name);
	}
	expect(have.has('flex-row')).toBe(true);
	expect(have.has('flex-col')).toBe(false);
	expect(have.has('gap-4')).toBe(false);
});

test('the list skeletons render no stray text', () => {
	render(
		<>
			<Tabs.List.Skeleton variant="underline" label="u">
				{null}
			</Tabs.List.Skeleton>
			<Tabs.List.Skeleton variant="segmented" label="s">
				{null}
			</Tabs.List.Skeleton>
		</>,
	);
	for (const bar of document.querySelectorAll('[aria-busy]')) {
		expect(bar.textContent?.replace('u', '').replace('s', '').trim() ?? '').not.toMatch(/\w{3,}/);
	}
});
