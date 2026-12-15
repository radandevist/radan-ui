// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import { BoneRegion } from '../bone-region/bone-region.web';
import { ResponsiveMenu } from './responsive-menu.web';

afterEach(cleanup);

const Demo = ({
	onChange = () => {},
	value = 'sea',
	allowCurrent,
}: {
	onChange?: (v: string) => void;
	value?: string;
	allowCurrent?: boolean;
}) => (
	<ResponsiveMenu value={value} onChange={onChange} allowCurrent={allowCurrent}>
		<ResponsiveMenu.Trigger>Transport</ResponsiveMenu.Trigger>
		<ResponsiveMenu.Content>
			<ResponsiveMenu.Title>Transport title</ResponsiveMenu.Title>
			<ResponsiveMenu.Subtitle>The freight is recomputed.</ResponsiveMenu.Subtitle>
			<ResponsiveMenu.Heading>Transport heading</ResponsiveMenu.Heading>
			<ResponsiveMenu.Option value="sea">
				<ResponsiveMenu.Option.Icon>
					<svg data-testid="icon" />
				</ResponsiveMenu.Option.Icon>
				<ResponsiveMenu.Option.Label>Boat</ResponsiveMenu.Option.Label>
				<ResponsiveMenu.Option.Meta>SEA</ResponsiveMenu.Option.Meta>
			</ResponsiveMenu.Option>
			<ResponsiveMenu.Separator />
			<ResponsiveMenu.Option value="air">
				<ResponsiveMenu.Option.Label>Plane</ResponsiveMenu.Option.Label>
			</ResponsiveMenu.Option>
			<ResponsiveMenu.Option value="tbd" disabled>
				<ResponsiveMenu.Option.Label>To confirm</ResponsiveMenu.Option.Label>
			</ResponsiveMenu.Option>
		</ResponsiveMenu.Content>
	</ResponsiveMenu>
);

// Both surfaces render their trigger (a CSS media query hides one): the dropdown's comes first in the DOM.
const trigger = (mode: 'sheet' | 'dropdown') => {
	const [dropdown, sheet] = screen.getAllByRole('button', { name: 'Transport' });
	return (mode === 'sheet' ? sheet : dropdown) ?? document.body;
};

test('renders one trigger per surface, closed', () => {
	render(<Demo />);
	expect(screen.getAllByRole('button', { name: 'Transport' })).toHaveLength(2);
	expect(screen.queryByRole('dialog')).toBeNull();
	expect(screen.queryByRole('menu', { hidden: true })).toBeNull();
});

test('sheet: opens as a named dialog with title, subtitle, options; checked is pressed', async () => {
	render(<Demo />);
	fireEvent.click(trigger('sheet'));
	const dialog = await screen.findByRole('dialog', { name: 'Transport title' });
	expect(dialog.getAttribute('data-mode')).toBe('sheet');
	// The hidden dropdown surface stays shut.
	expect(screen.queryByRole('menu', { hidden: true })).toBeNull();
	expect(within(dialog).getByText('The freight is recomputed.')).toBeTruthy();
	expect(within(dialog).queryByText('Transport heading')).toBeNull();
	expect(within(dialog).getByRole('button', { name: /Boat/ }).getAttribute('aria-pressed')).toBe('true');
	expect(within(dialog).getByRole('button', { name: /Plane/ }).getAttribute('aria-pressed')).toBe('false');
	expect(within(dialog).getByRole('button', { name: /To confirm/ })).toHaveProperty('disabled', true);
	expect(within(dialog).getByRole('separator')).toBeTruthy();
});

test('sheet: picking another option calls onChange once and closes', async () => {
	const onChange = vi.fn<(value: string) => void>();
	render(<Demo onChange={onChange} />);
	fireEvent.click(trigger('sheet'));
	fireEvent.click(await screen.findByRole('button', { name: /Plane/ }));
	expect(onChange).toHaveBeenCalledExactlyOnceWith('air');
	await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
});

test('sheet: the checked option only closes, unless allowCurrent', async () => {
	const onChange = vi.fn<(value: string) => void>();
	const { rerender } = render(<Demo onChange={onChange} />);
	fireEvent.click(trigger('sheet'));
	fireEvent.click(await screen.findByRole('button', { name: /Boat/ }));
	expect(onChange).not.toHaveBeenCalled();
	await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
	rerender(<Demo onChange={onChange} allowCurrent />);
	fireEvent.click(trigger('sheet'));
	fireEvent.click(await screen.findByRole('button', { name: /Boat/ }));
	expect(onChange).toHaveBeenCalledExactlyOnceWith('sea');
});

test('sheet: Escape closes it', async () => {
	render(<Demo />);
	fireEvent.click(trigger('sheet'));
	await screen.findByRole('dialog');
	fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' });
	await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
});

test('dropdown: opens a menu with the heading, a checked radio and a picked option', async () => {
	const onChange = vi.fn<(value: string) => void>();
	render(<Demo onChange={onChange} />);
	fireEvent.click(trigger('dropdown'));
	const menu = await screen.findByRole('menu', { hidden: true });
	expect(menu.getAttribute('data-mode')).toBe('dropdown');
	expect(screen.queryByRole('dialog', { hidden: true })).toBeNull();
	expect(within(menu).getByText('Transport heading')).toBeTruthy();
	expect(within(menu).queryByText('Transport title')).toBeNull();
	expect(within(menu).getByText('The freight is recomputed.')).toBeTruthy();
	expect(within(menu).getByRole('menuitemradio', { hidden: true, name: /Boat/ }).getAttribute('aria-checked')).toBe(
		'true',
	);
	expect(
		within(menu)
			.getByRole('menuitemradio', { hidden: true, name: /To confirm/ })
			.getAttribute('aria-disabled'),
	).toBe('true');
	fireEvent.click(within(menu).getByRole('menuitemradio', { hidden: true, name: /Plane/ }));
	expect(onChange).toHaveBeenCalledExactlyOnceWith('air');
	await vi.waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
});

test('skeleton: option rows are aria-hidden bones in a busy region', () => {
	render(
		<BoneRegion>
			<ResponsiveMenu.Option.Skeleton>
				<ResponsiveMenu.Option.Icon.Skeleton />
				<ResponsiveMenu.Option.Label.Skeleton />
				<ResponsiveMenu.Option.Meta.Skeleton />
			</ResponsiveMenu.Option.Skeleton>
		</BoneRegion>,
	);
	expect(document.querySelector('[aria-busy]')?.querySelectorAll('[aria-hidden]').length).toBeGreaterThanOrEqual(3);
});
