// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';

import { sheetOptionBox, optionIconSheet, optionMeta } from '../responsive-menu/responsive-menu.variants';
import { SplitBar } from '../split-bar/split-bar.web';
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

test('the same values as the ResponsiveMenu sheet option: 15 px text, 20 px muted icon, 14 px icon gap, 13 px meta', () => {
	const { container } = render(row());
	expect(sheetOptionBox).toContain('text-[15px]');
	expect(sheetOptionBox).toContain('gap-3.5');
	expect(optionIconSheet).toContain('size-5');
	expect(optionMeta).toContain('text-[13px]');
	expect(container.firstElementChild!.className).toContain('text-[15px]');
	expect(screen.getByRole('term').className).toContain('gap-3.5');
	const slot = screen.getByTestId('glyph').parentElement!;
	expect(slot.getAttribute('aria-hidden')).toBe('true');
	for (const cls of ['size-5', 'text-muted-foreground', '[&_svg]:size-full']) {
		expect(slot.className).toContain(cls);
	}
	expect(screen.getAllByRole('definition')[0]!.className).toContain('text-[13px]');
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

test('a long label: its text is one line cut with an ellipsis (title = full text); the legend mark after it is never cut', () => {
	const long = 'Platform service fee plus card fee plus the pickup expense share, a very long label';
	render(
		<DataRow.List>
			<DataRow>
				<DataRow.Label title={long}>
					<DataRow.Icon>{icon}</DataRow.Icon>
					{long}
					<DataRow.Mark>
						<SplitBar.Legend tone="chart-3" />
					</DataRow.Mark>
				</DataRow.Label>
				<DataRow.Value>735</DataRow.Value>
			</DataRow>
		</DataRow.List>,
	);
	const text = screen.getByText(long);
	for (const cls of ['truncate', 'min-w-0']) {
		expect(text.className).toContain(cls);
	}
	expect(text.getAttribute('title')).toBe(long);
	const mark = text.nextElementSibling!;
	expect(mark.className).toContain('shrink-0');
	expect(text.contains(mark)).toBe(false);
	expect(mark.querySelector('.size-2')).not.toBeNull();
	// The icon sits before the text column, outside the cut text.
	expect(text.contains(screen.getByTestId('glyph'))).toBe(false);
});

test('DataRow.Hint: a muted 12 px line under the text, inside the dt (ShopKartOS paid-block hint)', () => {
	render(
		<DataRow.List>
			<DataRow>
				<DataRow.Label>
					Freight
					<DataRow.Hint>Billed by the forwarder</DataRow.Hint>
				</DataRow.Label>
				<DataRow.Value>28,318</DataRow.Value>
			</DataRow>
		</DataRow.List>,
	);
	const hint = screen.getByText('Billed by the forwarder');
	for (const cls of ['text-xs', 'text-muted-foreground', 'truncate']) {
		expect(hint.className).toContain(cls);
	}
	expect(screen.getByRole('term').contains(hint)).toBe(true);
	// Under the text: the hint follows the text line in the text column, not on the line.
	expect(hint.previousElementSibling!.textContent).toBe('Freight');
	expect(hint.parentElement!.className).toContain('flex-col');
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

test('the skeleton is the same list, row and label frame with one bone per element', () => {
	const { container } = render(
		<DataRow.List.Skeleton variant="plain">
			<DataRow.Skeleton>
				<DataRow.Label.Skeleton>
					<DataRow.Icon.Skeleton />
					<DataRow.Mark>
						<SplitBar.Legend.Skeleton />
					</DataRow.Mark>
					<DataRow.Hint.Skeleton />
				</DataRow.Label.Skeleton>
				<DataRow.Secondary.Skeleton />
				<DataRow.Value.Skeleton />
			</DataRow.Skeleton>
		</DataRow.List.Skeleton>,
	);
	const real = render(
		<DataRow.List variant="plain">
			<DataRow>
				<DataRow.Label>
					<DataRow.Icon>{icon}</DataRow.Icon>x<DataRow.Hint>h</DataRow.Hint>
				</DataRow.Label>
			</DataRow>
		</DataRow.List>,
	).container.firstElementChild!;
	const region = container.querySelector('[aria-busy]')!;
	expect(screen.getByRole('status').textContent).toBe('Loading…');
	for (const cls of real.className.split(' ')) {
		expect(region.className).toContain(cls);
	}
	expect(region.className).toContain('gap-0');
	const skRow = region.firstElementChild!;
	expect(skRow.className).toBe(real.firstElementChild!.className);
	// Same label frame: dt classes, text column, text line.
	const realLabel = real.querySelector('dt')!;
	const skLabel = skRow.firstElementChild!;
	expect(skLabel.className).toBe(realLabel.className);
	expect(skLabel.children[1]!.className).toBe(realLabel.children[1]!.className);
	expect(skLabel.children[1]!.firstElementChild!.className).toBe(realLabel.children[1]!.firstElementChild!.className);
	const bones = region.querySelectorAll('.animate-pulse');
	expect(bones).toHaveLength(6); // icon, text, legend dot, hint, secondary, value
	for (const bone of bones) {
		expect(bone.getAttribute('aria-hidden')).toBe('true');
		expect(bone.textContent).toBe('');
	}
	expect(bones[0]!.className).toContain('size-5');
	// Line boxes: the 15 px text and both values on the 20 px line, the hint on 16 px.
	expect(bones[1]!.parentElement!.className).toContain('h-5');
	expect(bones[1]!.parentElement!.className).toContain('max-w-full'); // a wide text bone shrinks like the real text
	expect(bones[3]!.parentElement!.className).toContain('h-4');
	expect(bones[4]!.parentElement!.className).toContain('h-5');
	expect(bones[5]!.parentElement!.className).toContain('h-5');
});

test('a value skeleton follows the text size it stands for', () => {
	const { container } = render(<DataRow.Value.Skeleton size="xl" />);
	expect(container.firstElementChild!.className).toContain('h-7'); // text-xl's 28 px line box
});
