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
