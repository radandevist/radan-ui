// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';

import { SplitBar } from './split-bar.web';

afterEach(cleanup);

const items = () => within(screen.getByRole('list', { name: 'Split' })).queryAllByRole('listitem');
const grow = (el: HTMLElement) => el.style.flexGrow;

test('a named list: each segment reads its name and its share, and grows by its value', () => {
	render(
		<SplitBar label="Split" locale="en">
			<SplitBar.Segment value={11676} tone="chart-1">
				Purchase
			</SplitBar.Segment>
			<SplitBar.Segment value={28318} tone="chart-2">
				Freight
			</SplitBar.Segment>
			<SplitBar.Segment value={735} tone="chart-3">
				Fees
			</SplitBar.Segment>
		</SplitBar>,
	);
	const [purchase, freight, fees] = items();
	expect(items()).toHaveLength(3);
	expect(purchase!.textContent).toBe('Purchase 29%');
	expect(freight!.textContent).toBe('Freight 70%');
	expect(fees!.textContent).toBe('Fees 2%');
	expect([purchase, freight, fees].map((el) => grow(el!))).toEqual(['11676', '28318', '735']);
	// The text is for screen readers only.
	expect(purchase!.querySelector('.sr-only')).not.toBeNull();
});

test('every tone maps to its chart token, on the segment and on its legend dot', () => {
	const tokens = {
		'chart-1': 'bg-chart-1',
		'chart-2': 'bg-chart-2',
		'chart-3': 'bg-chart-3',
		'chart-4': 'bg-chart-4',
	} as const;
	// SAFETY: `tokens` is a literal object, its keys are exactly the tones.
	for (const [tone, cls] of Object.entries(tokens) as [keyof typeof tokens, string][]) {
		const { container, unmount } = render(
			<>
				<SplitBar label="Split">
					<SplitBar.Segment value={1} tone={tone}>
						x
					</SplitBar.Segment>
				</SplitBar>
				<SplitBar.Legend tone={tone} />
			</>,
		);
		expect(items()[0]!.className).toContain(cls);
		const dot = container.querySelector('span[aria-hidden]')!;
		expect(dot.className).toContain(cls);
		unmount();
	}
});

test('the shares follow the values, whatever they sum to; the French locale reads "50 %"', () => {
	render(
		<SplitBar label="Split" locale="fr">
			<SplitBar.Segment value={3} tone="chart-1">
				a
			</SplitBar.Segment>
			<SplitBar.Segment value={3} tone="chart-2">
				b
			</SplitBar.Segment>
		</SplitBar>,
	);
	expect(items().map((el) => el.textContent?.replace(/\s/g, ' '))).toEqual(['a 50 %', 'b 50 %']);
});

test('zero, negative and NaN segments are neither drawn nor counted', () => {
	render(
		<SplitBar label="Split" locale="en">
			<SplitBar.Segment value={0} tone="chart-1">
				zero
			</SplitBar.Segment>
			<SplitBar.Segment value={-5} tone="chart-1">
				negative
			</SplitBar.Segment>
			<SplitBar.Segment value={Number.NaN} tone="chart-1">
				nan
			</SplitBar.Segment>
			<SplitBar.Segment value={Number.POSITIVE_INFINITY} tone="chart-1">
				infinite
			</SplitBar.Segment>
			<SplitBar.Segment value={1} tone="chart-2">
				one
			</SplitBar.Segment>
			<SplitBar.Segment value={3} tone="chart-3">
				three
			</SplitBar.Segment>
		</SplitBar>,
	);
	expect(items().map((el) => el.textContent)).toEqual(['one 25%', 'three 75%']);
});

test('all zero: an empty list, an outlined track (not a filled bone), no segment, no NaN', () => {
	render(
		<SplitBar label="Split">
			<SplitBar.Segment value={0} tone="chart-1">
				a
			</SplitBar.Segment>
			<SplitBar.Segment value={0} tone="chart-2">
				b
			</SplitBar.Segment>
		</SplitBar>,
	);
	const bar = screen.getByRole('list', { name: 'Split' });
	expect(items()).toHaveLength(0);
	expect(bar.childNodes).toHaveLength(0); // `:empty` matches: the outlined track applies
	expect(bar.className).toContain('empty:shadow-raised-control');
});

test('one segment fills the bar: 100 %', () => {
	render(
		<SplitBar label="Split" locale="en">
			<SplitBar.Segment value={42} tone="chart-1">
				only
			</SplitBar.Segment>
		</SplitBar>,
	);
	expect(items().map((el) => el.textContent)).toEqual(['only 100%']);
});

test('a share under 1 % is still seen (4 px minimum) and read with one decimal', () => {
	render(
		<SplitBar label="Split" locale="en">
			<SplitBar.Segment value={999} tone="chart-1">
				big
			</SplitBar.Segment>
			<SplitBar.Segment value={1} tone="chart-2">
				tiny
			</SplitBar.Segment>
		</SplitBar>,
	);
	const tiny = items()[1]!;
	expect(tiny.className).toContain('min-w-1');
	expect(tiny.textContent).toBe('tiny 0.1%');
});

test('segments in arrays and fragments are counted', () => {
	const values = [1, 1];
	render(
		<SplitBar label="Split" locale="en">
			{values.map((value, i) => (
				// oxlint-disable-next-line react/no-array-index-key -- a fixed test list
				<SplitBar.Segment key={i} value={value} tone="chart-1">
					{`s${i}`}
				</SplitBar.Segment>
			))}
			<>
				<SplitBar.Segment value={2} tone="chart-2">
					f
				</SplitBar.Segment>
			</>
		</SplitBar>,
	);
	expect(items().map((el) => el.textContent)).toEqual(['s0 25%', 's1 25%', 'f 50%']);
});

test('the bar: 8 px high, 6 px radius, 2 px gaps, no motion of its own', () => {
	render(
		<SplitBar label="Split">
			<SplitBar.Segment value={1} tone="chart-1">
				a
			</SplitBar.Segment>
		</SplitBar>,
	);
	const bar = screen.getByRole('list', { name: 'Split' });
	for (const cls of ['h-2', 'rounded-sm', 'gap-0.5', 'overflow-hidden']) {
		expect(bar.className).toContain(cls);
	}
	expect(bar.outerHTML).not.toMatch(/transition|animate-/);
});

test('the legend dot is decorative: hidden, 8 px, 2 px radius, spaced after what precedes it', () => {
	const { container } = render(<SplitBar.Legend tone="chart-1" />);
	const dot = container.firstElementChild!;
	expect(dot.getAttribute('aria-hidden')).toBe('true');
	for (const cls of ['size-2', 'rounded-xs', 'not-first:ms-2']) {
		expect(dot.className).toContain(cls);
	}
});

test('the skeletons are hidden bones of the same size, radius and spacing', () => {
	const { container } = render(
		<>
			<SplitBar.Skeleton />
			<SplitBar.Legend.Skeleton />
		</>,
	);
	// SAFETY: the fragment renders exactly two elements.
	const [bar, dot] = [...container.children] as HTMLElement[];
	for (const bone of [bar!, dot!]) {
		expect(bone.getAttribute('aria-hidden')).toBe('true');
		expect(bone.className).toContain('animate-pulse');
		expect(bone.className).toContain('bg-foreground/10');
	}
	for (const cls of ['h-2', 'w-full', 'rounded-sm']) {
		expect(bar!.className).toContain(cls);
	}
	const real = render(<SplitBar.Legend tone="chart-1" />).container.firstElementChild!;
	expect(dot!.className.replace(/ ?animate-pulse| ?bg-foreground\/10| ?motion-reduce:animate-none/g, '').trim()).toBe(
		real.className.replace(/ ?bg-\S+/, '').trim(),
	);
});
