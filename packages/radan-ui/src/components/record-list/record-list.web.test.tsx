// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import { RecordList } from './record-list.web';

afterEach(cleanup);

const row = (props: { onPress?: () => void; accessibilityLabel?: string } = {}) => (
	<RecordList>
		<RecordList.Item {...props}>
			<RecordList.Title>V-118 · Dancing cactus</RecordList.Title>
			<RecordList.Status>Paid</RecordList.Status>
			<RecordList.Details>Hery · 25 000 Ar · 14/12</RecordList.Details>
		</RecordList.Item>
	</RecordList>
);

test('a list of list items; a static row has no button', () => {
	render(row());
	expect(screen.getByRole('list').tagName).toBe('UL');
	expect(screen.getAllByRole('listitem')).toHaveLength(1);
	expect(screen.queryByRole('button')).toBeNull();
});

test('onPress: the whole row is one real button in the li, pressed once per click, named by its text', () => {
	const onPress = vi.fn<() => void>();
	render(row({ onPress }));
	const button = screen.getByRole('button', { name: /Dancing cactus.*Paid.*Hery · 25 000 Ar/ });
	expect(button.tagName).toBe('BUTTON');
	expect(button.getAttribute('type')).toBe('button');
	expect(screen.getByRole('listitem').firstElementChild).toBe(button);
	expect(button.className).toContain('min-h-11');
	expect(button.className).toContain('focus-visible:ring-2');
	expect(button.className).toContain('hover:bg-secondary');
	// Phrasing content only inside a button: every part is a span.
	for (const child of button.children) {
		expect(child.tagName).toBe('SPAN');
	}
	fireEvent.click(within(button).getByText('Paid'));
	expect(onPress).toHaveBeenCalledTimes(1);
});

test('accessibilityLabel names a pressable row', () => {
	render(row({ onPress: () => {}, accessibilityLabel: 'Open sale V-118' }));
	expect(screen.getByRole('button', { name: 'Open sale V-118' })).toBeTruthy();
});

test('layout: the title takes the room and is cut, the status never shrinks, the details fill a line, two lines at most', () => {
	render(row());
	const title = screen.getByText('V-118 · Dancing cactus');
	for (const cls of ['flex-1', 'min-w-32', 'truncate']) {
		expect(title.className).toContain(cls);
	}
	expect(screen.getByText('Paid').className).toContain('shrink-0');
	const details = screen.getByText('Hery · 25 000 Ar · 14/12');
	for (const cls of ['w-full', 'line-clamp-2', 'break-words', 'text-muted-foreground']) {
		expect(details.className).toContain(cls);
	}
	expect(screen.getByRole('listitem').className).toContain('flex-wrap');
});

test('a row without status or details keeps the 44 px target', () => {
	render(
		<RecordList>
			<RecordList.Item>
				<RecordList.Title>Only a title</RecordList.Title>
			</RecordList.Item>
		</RecordList>,
	);
	expect(screen.getByRole('listitem').className).toContain('min-h-11');
});

test('the skeleton mirrors the real list: same frame, row box and part boxes, one bone per element', () => {
	const { container } = render(
		<RecordList.Skeleton>
			<RecordList.Item.Skeleton>
				<RecordList.Title.Skeleton />
				<RecordList.Status.Skeleton />
				<RecordList.Details.Skeleton />
			</RecordList.Item.Skeleton>
		</RecordList.Skeleton>,
	);
	const real = render(row({ onPress: () => {} })).container.firstElementChild!;
	const region = container.querySelector('[aria-busy]')!;
	expect(screen.getByRole('status').textContent).toBe('Loading…');
	for (const cls of real.className.split(' ')) {
		expect(region.className).toContain(cls);
	}
	const skRow = region.firstElementChild!;
	const realButton = real.querySelector('button')!;
	for (const cls of realButton.className.split(' ').filter((c) => !/hover|focus|cursor|text-left|outline/.test(c))) {
		expect(skRow.className).toContain(cls);
	}
	const [title, status, details] = [...skRow.children];
	const realTitle = real.querySelector('span')!;
	for (const cls of title!.className.split(' ')) {
		expect(realTitle.className).toContain(cls);
	}
	expect(status!.className).toContain('shrink-0');
	expect(details!.className).toContain('w-full');
	const bones = region.querySelectorAll('.animate-pulse');
	expect(bones).toHaveLength(3);
	expect(bones[1]!.className).toContain('h-6'); // the status pill's 24 px
	for (const bone of bones) {
		expect(bone.getAttribute('aria-hidden')).toBe('true');
		expect(bone.textContent).toBe('');
	}
});

// A control beside the row: never a button inside a button.
const slotted = (onPress?: () => void, onPick?: () => void, onMenu?: () => void) => (
	<RecordList>
		<RecordList.Item onPress={onPress} className="bg-card">
			<>
				<RecordList.Action>
					<button type="button" aria-label="Actions of V-118" onClick={onMenu} />
				</RecordList.Action>
				<RecordList.Lead>
					<input type="checkbox" aria-label="Select V-118" onChange={onPick} />
				</RecordList.Lead>
			</>
			<RecordList.Title>V-118 · Dancing cactus</RecordList.Title>
			<RecordList.Status>Paid</RecordList.Status>
		</RecordList.Item>
	</RecordList>
);

test('Lead and Action stand outside the row button, in reading order, each with its own action', () => {
	const onPress = vi.fn<() => void>();
	const onPick = vi.fn<() => void>();
	const onMenu = vi.fn<() => void>();
	const { container } = render(slotted(onPress, onPick, onMenu));
	expect(container.querySelector('button button, button input')).toBeNull();
	const checkbox = screen.getByRole('checkbox', { name: 'Select V-118' });
	// The row is named by its own text only.
	const main = screen.getByRole('button', { name: /^V-118 · Dancing cactus\s*Paid$/ });
	const menu = screen.getByRole('button', { name: 'Actions of V-118' });
	// Reading and Tab order, whatever the order in the source: the checkbox, the row, the menu.
	expect([...container.querySelectorAll('button, input')]).toEqual([checkbox, main, menu]);
	fireEvent.click(checkbox);
	fireEvent.click(menu);
	expect(onPress).not.toHaveBeenCalled();
	expect(onPick).toHaveBeenCalledTimes(1);
	expect(onMenu).toHaveBeenCalledTimes(1);
	fireEvent.click(main);
	expect(onPress).toHaveBeenCalledTimes(1);
	expect(main.className).toContain('min-h-11');
	// The caller's class covers the whole row: a selected row's colour reaches its checkbox and its menu.
	expect(main.closest('li')!.className).toContain('bg-card');
	expect(main.className).not.toContain('bg-card');
	expect(main.className).not.toContain('w-full');
});

test('Lead and Action on a static row: the row is no button', () => {
	render(slotted());
	expect(screen.getAllByRole('button')).toHaveLength(1);
	expect(screen.getAllByRole('listitem')).toHaveLength(1);
	expect(screen.getByRole('checkbox', { name: 'Select V-118' })).toBeTruthy();
});

test('the skeletons of Lead and Action: same boxes as the real ones, one bone each, or your own bone', () => {
	const { container } = render(
		<RecordList.Skeleton>
			<RecordList.Item.Skeleton className="bg-card">
				<RecordList.Lead.Skeleton />
				<RecordList.Title.Skeleton />
				<RecordList.Action.Skeleton />
			</RecordList.Item.Skeleton>
			<RecordList.Item.Skeleton>
				<RecordList.Title.Skeleton />
				<RecordList.Action.Skeleton>
					<i data-testid="own" />
				</RecordList.Action.Skeleton>
			</RecordList.Item.Skeleton>
		</RecordList.Skeleton>,
	);
	const [first, second] = container.querySelector('[aria-busy]')!.children;
	const real = render(slotted(() => {})).container.querySelector('li')!;
	expect(first!.className).toBe(real.className);
	expect(first!.children[0]!.className).toBe(real.children[0]!.className);
	expect(first!.children[2]!.className).toBe(real.children[2]!.className);
	expect(first!.querySelectorAll('.animate-pulse')).toHaveLength(3);
	expect(second!.querySelectorAll('.animate-pulse')).toHaveLength(1);
	expect(screen.getByTestId('own')).toBeTruthy();
});

test('a Lead or an Action that comes and goes keeps the row button, and its focus', () => {
	const list = (selecting: boolean) => (
		<RecordList>
			<RecordList.Item onPress={() => {}}>
				{selecting && (
					<RecordList.Lead>
						<input type="checkbox" aria-label="Select A" />
					</RecordList.Lead>
				)}
				<RecordList.Title>A</RecordList.Title>
			</RecordList.Item>
		</RecordList>
	);
	const { rerender } = render(list(false));
	const button = screen.getByRole('button', { name: 'A' });
	const title = screen.getByText('A');
	button.focus();
	for (const selecting of [true, false]) {
		rerender(list(selecting));
		expect(screen.queryAllByRole('checkbox')).toHaveLength(selecting ? 1 : 0);
		expect(screen.getByRole('button', { name: 'A' })).toBe(button);
		expect(screen.getByText('A')).toBe(title);
		expect(document.activeElement).toBe(button);
	}
});
