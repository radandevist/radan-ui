// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import { spokenShares } from './split-bar.shares';
import { SplitBar } from './split-bar.web';

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
});

const items = () => within(screen.getByRole('list', { name: 'Split' })).queryAllByRole('listitem');
const texts = () => items().map((el) => el.textContent?.replace(/\s/g, ' '));

const landed = (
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
	</SplitBar>
);

test('an explicit list (role="list": Safari drops it under list-style none), named, one item per segment', () => {
	render(landed);
	const bar = screen.getByRole('list', { name: 'Split' });
	expect(bar.tagName).toBe('UL');
	expect(bar.getAttribute('role')).toBe('list');
	expect(items()).toHaveLength(3);
	expect(items().map((el) => el.style.flexGrow)).toEqual(['11676', '28318', '735']);
	expect(items()[0]!.querySelector('.sr-only')).not.toBeNull();
});

test('the spoken shares add up to 100: 28.7 / 69.5 / 1.8 read 29 / 69 / 2 (not the rounded 29 / 70 / 2 = 101)', () => {
	render(landed);
	expect(texts()).toEqual(['Purchase 29%', 'Freight 69%', 'Fees 2%']);
	expect(spokenShares([11676, 28318, 735], 'en')).toEqual(['29%', '69%', '2%']);
});

test('largest remainder: three thirds read 34 / 33 / 33, the earlier first on a tie', () => {
	expect(spokenShares([1, 1, 1], 'en')).toEqual(['34%', '33%', '33%']);
});

test('every tone maps to its chart token, on the segment and on its legend dot', () => {
	for (const tone of ['chart-1', 'chart-2', 'chart-3', 'chart-4'] as const) {
		const { container, unmount } = render(
			<>
				<SplitBar label="Split" locale="en">
					<SplitBar.Segment value={1} tone={tone}>
						x
					</SplitBar.Segment>
				</SplitBar>
				<SplitBar.Legend tone={tone} />
			</>,
		);
		expect(items()[0]!.className).toContain(`bg-${tone}`);
		expect(container.querySelector('span[aria-hidden]')!.className).toContain(`bg-${tone}`);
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
	expect(texts()).toEqual(['a 50 %', 'b 50 %']);
});

test('zero, negative, NaN and infinite segments are neither drawn nor counted', () => {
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
	expect(texts()).toEqual(['one 25%', 'three 75%']);
});

test('all zero: an empty list, an outlined track (not a filled bone), no segment, no NaN', () => {
	render(
		<SplitBar label="Split" locale="en">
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
	expect(texts()).toEqual(['only 100%']);
});

test('a share under 1 % is still seen (4 px minimum) and reads "< 1 %", the others still add to 100', () => {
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
	expect(items()[1]!.className).toContain('min-w-1');
	expect(texts()).toEqual(['big 100%', 'tiny < 1%']);
});

test('segments in arrays and fragments are counted', () => {
	render(
		<SplitBar label="Split" locale="en">
			{['s0', 's1'].map((name) => (
				<SplitBar.Segment key={name} value={1} tone="chart-1">
					{name}
				</SplitBar.Segment>
			))}
			<>
				<SplitBar.Segment value={2} tone="chart-2">
					f
				</SplitBar.Segment>
			</>
		</SplitBar>,
	);
	expect(texts()).toEqual(['s0 25%', 's1 25%', 'f 50%']);
});

test('a segment wrapped in another component is dropped, with a development warning (never an empty-yet-spoken bar)', () => {
	const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
	const Wrapped = () => (
		<SplitBar.Segment value={5} tone="chart-3">
			hidden
		</SplitBar.Segment>
	);
	render(
		<SplitBar label="Split" locale="en">
			<SplitBar.Segment value={1} tone="chart-1">
				seen
			</SplitBar.Segment>
			<Wrapped />
		</SplitBar>,
	);
	expect(texts()).toEqual(['seen 100%']);
	expect(warn).toHaveBeenCalledWith(expect.stringContaining('SplitBar: only SplitBar.Segment children are drawn'));
});

test('no warning for well-formed children; a segment alone (outside a bar) draws nothing', () => {
	const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
	render(landed);
	expect(warn).not.toHaveBeenCalled();
	const { container } = render(
		<SplitBar.Segment value={1} tone="chart-1">
			x
		</SplitBar.Segment>,
	);
	expect(container.innerHTML).toBe('');
});

test('the bar: 8 px high, 6 px radius, 2 px gaps, no motion of its own', () => {
	render(landed);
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

test('two fragments with the same keys keep their own segments, and a removed one goes', () => {
	const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
	const list = (prefix: string, ids: string[]) =>
		ids.map((id) => (
			<SplitBar.Segment key={id} value={10} tone="chart-1">
				{`${prefix}${id}`}
			</SplitBar.Segment>
		));
	const bar = (a: string[], b: string[]) => (
		<SplitBar label="Split" locale="en">
			<>{list('a', a)}</>
			<>{list('b', b)}</>
		</SplitBar>
	);
	const { rerender } = render(bar(['1', '2'], ['1', '2']));
	expect(items()).toHaveLength(4);
	rerender(bar([], ['2']));
	expect(texts().join(' ')).toContain('b2');
	expect(texts().join(' ')).not.toMatch(/a1|a2|b1/);
	expect(items()).toHaveLength(1);
	expect(error).not.toHaveBeenCalled();
});
