// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';

import { DataRow } from './data-row.web';

afterEach(cleanup);

const icon = <svg data-testid="glyph" viewBox="0 0 24 24" />;

const row = (secondary = true) => (
	<DataRow.List>
		<DataRow>
			<DataRow.Label>
				<DataRow.Icon>{icon}</DataRow.Icon>
				Purchase
			</DataRow.Label>
			{secondary && <DataRow.Secondary>16.8 ¥</DataRow.Secondary>}
			<DataRow.Value>11,676</DataRow.Value>
		</DataRow>
	</DataRow.List>
);

test('a description list: the row is a dt and its dd(s), every part in place', () => {
	const { container } = render(row());
	const list = container.firstElementChild!;
	expect(list.tagName).toBe('DL');
	const group = list.firstElementChild!;
	expect(group.tagName).toBe('DIV');
	expect([...group.children].map((el) => el.tagName)).toEqual(['DT', 'DD', 'DD']);
	expect(screen.getByRole('term').textContent).toBe('Purchase');
	expect(screen.getAllByRole('definition').map((el) => el.textContent)).toEqual(['16.8 ¥', '11,676']);
});

test('the icon is hidden, muted, the 16 px glyph slot, 8 px before the text', () => {
	render(row());
	const slot = screen.getByTestId('glyph').parentElement!;
	expect(slot.getAttribute('aria-hidden')).toBe('true');
	for (const cls of ['size-4', 'text-muted-foreground', 'me-2', '[&_svg]:size-full']) {
		expect(slot.className).toContain(cls);
	}
});

test('label secondary-foreground; secondary muted and medium; value semibold; both tabular and never wrapped', () => {
	render(row());
	expect(screen.getByRole('term').className).toContain('text-foreground-secondary');
	const [secondary, value] = screen.getAllByRole('definition');
	for (const cls of ['text-muted-foreground', 'font-medium', 'tabular-nums', 'whitespace-nowrap', 'shrink-0']) {
		expect(secondary!.className).toContain(cls);
	}
	for (const cls of ['text-foreground', 'font-semibold', 'tabular-nums', 'whitespace-nowrap', 'shrink-0']) {
		expect(value!.className).toContain(cls);
	}
});

test('without a secondary value: one dd', () => {
	render(row(false));
	expect(screen.getAllByRole('definition')).toHaveLength(1);
});

test('a long label stays on one line, cut with an ellipsis, its full text in the title', () => {
	const long = 'Platform service fee plus card fee plus the pickup expense share, a very long label';
	render(
		<DataRow.List>
			<DataRow>
				<DataRow.Label title={long}>{long}</DataRow.Label>
				<DataRow.Value>735</DataRow.Value>
			</DataRow>
		</DataRow.List>,
	);
	const label = screen.getByRole('term');
	for (const cls of ['truncate', 'min-w-0', 'flex-1']) {
		expect(label.className).toContain(cls);
	}
	expect(label.getAttribute('title')).toBe(long);
});

test('the value and the label take any node (an inline bold count, a coloured gain)', () => {
	render(
		<DataRow.List>
			<DataRow>
				<DataRow.Label>
					To invest for <b>2</b> pcs
				</DataRow.Label>
				<DataRow.Value className="text-status-success">
					<span data-testid="gain">+81,542</span>
				</DataRow.Value>
			</DataRow>
		</DataRow.List>,
	);
	expect(screen.getByRole('term').textContent).toBe('To invest for 2 pcs');
	expect(screen.getByTestId('gain').parentElement!.className).toContain('text-status-success');
});

test('divided (default): hairline between rows, 12 px row padding; plain: no divider, 8 px', () => {
	const { container } = render(
		<>
			<DataRow.List />
			<DataRow.List variant="plain" />
		</>,
	);
	const [divided, plain] = [...container.children];
	expect(divided!.className).toContain('divide-y');
	expect(divided!.className).toContain('divide-border');
	expect(divided!.className).toContain('*:py-3');
	expect(plain!.className).not.toContain('divide-y');
	expect(plain!.className).toContain('*:py-2');
});

test('the skeleton is the same list and row frame with one bone per element', () => {
	const { container } = render(
		<DataRow.List.Skeleton variant="plain">
			<DataRow.Skeleton>
				<DataRow.Label.Skeleton>
					<DataRow.Icon.Skeleton />
				</DataRow.Label.Skeleton>
				<DataRow.Secondary.Skeleton width="w-10" />
				<DataRow.Value.Skeleton />
			</DataRow.Skeleton>
		</DataRow.List.Skeleton>,
	);
	const real = render(
		<DataRow.List variant="plain">
			<DataRow />
		</DataRow.List>,
	).container.firstElementChild!;
	const region = container.querySelector('[aria-busy]')!;
	expect(screen.getByRole('status').textContent).toBe('Loading…');
	// Same list and row classes as the real ones (the region only adds its flex column, gap cancelled).
	for (const cls of real.className.split(' ')) {
		expect(region.className).toContain(cls);
	}
	expect(region.className).toContain('gap-0');
	expect(region.firstElementChild!.className).toBe(real.firstElementChild!.className);
	const bones = region.querySelectorAll('.animate-pulse');
	expect(bones).toHaveLength(4); // icon, label, secondary, value
	for (const bone of bones) {
		expect(bone.getAttribute('aria-hidden')).toBe('true');
		expect(bone.textContent).toBe('');
	}
	// The icon bone has the icon's slot (16 px, 8 px gap); the text lines sit in a 20 px line box (text-sm's).
	expect(bones[0]!.className).toContain('size-4');
	expect(bones[0]!.className).toContain('me-2');
	for (const bone of [...bones].slice(1)) {
		expect(bone.parentElement!.className).toContain('h-5');
	}
});

test('a value skeleton follows the text size it stands for', () => {
	const { container } = render(<DataRow.Value.Skeleton size="xl" />);
	expect(container.firstElementChild!.className).toContain('h-7'); // text-xl's 28 px line box
});
