// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';

import type { CalloutTone } from './callout.contract';
import { Callout } from './callout.web';

afterEach(cleanup);

const line = (tone: CalloutTone, label: string, text: string) => (
	<Callout tone={tone}>
		<Callout.Icon label={label}>
			<svg data-testid="glyph" viewBox="0 0 24 24" />
		</Callout.Icon>
		<Callout.Text>{text}</Callout.Text>
	</Callout>
);

test.each([
	['warning', 'Warning', 'text-status-warning'],
	['info', 'Info', 'text-[var(--radan-ui-status-open-foreground)]'],
] as const)(
	'%s: a note that reads the tone in words, then the text; the icon takes the tone colour',
	(tone, label, cls) => {
		render(line(tone, label, 'No dimension written: check the size'));
		const note = screen.getByRole('note');
		expect(note.textContent).toBe(`${label}No dimension written: check the size`);
		expect(note.getAttribute('data-tone')).toBe(tone);
		expect(screen.getByText(label).className).toContain('sr-only');
		const slot = screen.getByTestId('glyph').parentElement!;
		expect(slot.getAttribute('aria-hidden')).toBe('true');
		expect(slot.className).toContain(cls);
		expect(slot.className).toContain('size-4');
		// The text keeps the secondary foreground whatever the tone: the colour is on the icon only.
		expect(note.className).toContain('text-foreground-secondary');
	},
);

test('never an alert: nothing is announced on mount', () => {
	render(line('warning', 'Warning', 'x'));
	expect(screen.queryByRole('alert')).toBeNull();
	expect(screen.queryByRole('status')).toBeNull();
});

test('a long text wraps beside the icon, which stays on the first line', () => {
	const long =
		'Seven colours; picked the taro purple three-level one, the 7 ¥ one is the simple grey version without wheels';
	render(line('warning', 'Warning', long));
	const text = screen.getByText(long);
	expect(text.tagName).toBe('P');
	for (const cls of ['min-w-0', 'flex-1', 'text-pretty']) {
		expect(text.className).toContain(cls);
	}
	expect(text.className).not.toContain('truncate');
	expect(screen.getByRole('note').className).toContain('items-start');
	expect(screen.getByTestId('glyph').parentElement!.className).toContain('mt-0.5'); // centred on the 20 px first line
});

test('the skeleton: same frame, an icon bone of the icon slot, a text line in its 20 px box', () => {
	const { container } = render(
		<Callout.Skeleton>
			<Callout.Icon.Skeleton />
			<Callout.Text.Skeleton />
		</Callout.Skeleton>,
	);
	const real = render(line('info', 'Info', 'x')).container.firstElementChild!;
	const frame = container.firstElementChild!;
	expect(frame.className).toBe(real.className);
	const bones = frame.querySelectorAll('.animate-pulse');
	expect(bones).toHaveLength(2);
	const iconSlot = screen.getByTestId('glyph').parentElement!;
	expect(bones[0]!.className).toContain('size-4');
	expect(bones[0]!.className).toContain('mt-0.5');
	expect(iconSlot.className).toContain('mt-0.5');
	expect(bones[1]!.parentElement!.className).toContain('h-5');
	for (const bone of bones) {
		expect(bone.getAttribute('aria-hidden')).toBe('true');
	}
});
