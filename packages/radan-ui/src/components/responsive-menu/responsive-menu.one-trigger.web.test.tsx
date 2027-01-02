// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import { listenersAdded, setDesktop, stubWindow } from './responsive-menu.test-utils';
import { ResponsiveMenu } from './responsive-menu.web';

afterEach(cleanup);
stubWindow();

const Actions = ({ onSelect = () => {} }: { onSelect?: () => void }) => (
	<ResponsiveMenu align="end">
		<ResponsiveMenu.Trigger data-testid="the-trigger">Account</ResponsiveMenu.Trigger>
		<ResponsiveMenu.Content title="Account menu" data-testid="the-content">
			<ResponsiveMenu.Title>Ada</ResponsiveMenu.Title>
			<ResponsiveMenu.Heading>Ada Lovelace</ResponsiveMenu.Heading>
			<ResponsiveMenu.Group>
				<ResponsiveMenu.Heading>Language</ResponsiveMenu.Heading>
				<ResponsiveMenu.RadioGroup value="fr" onValueChange={() => {}}>
					<ResponsiveMenu.Option value="fr">
						<ResponsiveMenu.Option.Label>Français</ResponsiveMenu.Option.Label>
					</ResponsiveMenu.Option>
					<ResponsiveMenu.Option value="en">
						<ResponsiveMenu.Option.Label>English</ResponsiveMenu.Option.Label>
					</ResponsiveMenu.Option>
				</ResponsiveMenu.RadioGroup>
			</ResponsiveMenu.Group>
			<ResponsiveMenu.Item onSelect={onSelect}>
				<ResponsiveMenu.Item.Label>Log out</ResponsiveMenu.Item.Label>
			</ResponsiveMenu.Item>
		</ResponsiveMenu.Content>
	</ResponsiveMenu>
);

const trigger = () => screen.getByTestId('the-trigger');

test('one trigger, the same element on a phone and on a desktop, closed or open', async () => {
	render(<Actions />);
	const before = trigger();
	expect(screen.getAllByTestId('the-trigger')).toHaveLength(1);
	setDesktop(false);
	fireEvent.click(trigger());
	await screen.findByRole('dialog');
	expect(trigger()).toBe(before);
	setDesktop(true);
	await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
	fireEvent.click(trigger());
	await screen.findByRole('menu', { hidden: true });
	expect(trigger()).toBe(before);
	expect(screen.getAllByTestId('the-trigger')).toHaveLength(1);
});

test('nothing but the trigger is in the page until a press, and only the chosen surface after it', async () => {
	setDesktop(false);
	const { container } = render(<Actions />);
	// A wrapper that keeps events out of the row, and the trigger.
	expect(container.querySelectorAll('*')).toHaveLength(2);
	fireEvent.click(trigger());
	await screen.findByRole('dialog');
	expect(screen.queryByRole('menu', { hidden: true })).toBeNull();
	expect(document.querySelectorAll('[data-mode="dropdown"]')).toHaveLength(0);
});

test('aria-haspopup follows the window; an open sheet is expanded and controlled, as a dropdown is', async () => {
	render(<Actions />);
	expect(trigger().getAttribute('aria-haspopup')).toBe('menu');
	setDesktop(false);
	expect(trigger().getAttribute('aria-haspopup')).toBe('dialog');
	expect(trigger().getAttribute('aria-expanded')).toBe('false');
	fireEvent.click(trigger());
	const sheet = await screen.findByRole('dialog');
	expect(trigger().getAttribute('aria-expanded')).toBe('true');
	expect(trigger().getAttribute('aria-controls')).toBe(sheet.id);
	expect(trigger().hasAttribute('data-popup-open')).toBe(true);
	setDesktop(true);
	await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
	expect(trigger().getAttribute('aria-haspopup')).toBe('menu');
	expect(trigger().getAttribute('aria-expanded')).toBe('false');
	fireEvent.click(trigger());
	const menu = await screen.findByRole('menu', { hidden: true });
	expect(trigger().getAttribute('aria-expanded')).toBe('true');
	expect(trigger().getAttribute('aria-controls')).toBe(menu.closest('[id]')?.id ?? menu.id);
	expect(trigger().hasAttribute('data-popup-open')).toBe(true);
});

test.each([
	['ArrowDown', 'desktop'],
	['ArrowUp', 'desktop'],
	['ArrowDown', 'phone'],
] as const)('%s on the trigger opens the menu (%s)', async (key, where) => {
	render(<Actions />);
	setDesktop(where === 'desktop');
	trigger().focus();
	fireEvent.keyDown(trigger(), { key });
	await vi.waitFor(() =>
		expect(screen.queryByRole(where === 'desktop' ? 'menu' : 'dialog', { hidden: true })).not.toBeNull(),
	);
});

test('a mouse press opens the dropdown on the press, and one press more closes it', async () => {
	render(<Actions />);
	fireEvent.mouseDown(trigger());
	await screen.findByRole('menu', { hidden: true });
	fireEvent.mouseUp(trigger());
	fireEvent.click(trigger());
	fireEvent.mouseDown(trigger());
	await vi.waitFor(() => expect(screen.queryByRole('menu', { hidden: true })).toBeNull());
});

test('a sheet opened by a mouse press also opens once, and a second press closes nothing by surprise', async () => {
	render(<Actions />);
	setDesktop(false);
	fireEvent.mouseDown(trigger());
	fireEvent.mouseUp(trigger());
	fireEvent.click(trigger());
	await screen.findByRole('dialog');
	expect(screen.getAllByRole('dialog')).toHaveLength(1);
});

test('crossing md closes the open menu, and the focus is on the same trigger', async () => {
	render(<Actions />);
	setDesktop(false);
	fireEvent.click(trigger());
	await screen.findByRole('dialog');
	setDesktop(true);
	await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
	await vi.waitFor(() => expect(document.activeElement).toBe(trigger()));
	fireEvent.click(trigger());
	await screen.findByRole('menu', { hidden: true });
	setDesktop(false);
	await vi.waitFor(() => expect(screen.queryByRole('menu', { hidden: true })).toBeNull());
	await vi.waitFor(() => expect(document.activeElement).toBe(trigger()));
});

test('a hundred menus share one media listener', () => {
	render(
		<>
			{Array.from({ length: 100 }, (_, index) => (
				<Actions key={index} />
			))}
		</>,
	);
	// Per menu it would be a hundred more.
	expect(listenersAdded()).toBe(1);
});

test('data-* land on the surface that opens, sheet or dropdown', async () => {
	render(<Actions />);
	setDesktop(false);
	fireEvent.click(trigger());
	expect((await screen.findByRole('dialog')).getAttribute('data-testid')).toBe('the-content');
	setDesktop(true);
	await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
	fireEvent.click(trigger());
	expect((await screen.findByRole('menu', { hidden: true })).getAttribute('data-testid')).toBe('the-content');
});

test('Escape and a press outside close the dropdown', async () => {
	render(<Actions />);
	fireEvent.click(trigger());
	const menu = await screen.findByRole('menu', { hidden: true });
	fireEvent.keyDown(menu, { key: 'Escape' });
	await vi.waitFor(() => expect(screen.queryByRole('menu', { hidden: true })).toBeNull());
	fireEvent.click(trigger());
	await screen.findByRole('menu', { hidden: true });
	fireEvent.pointerDown(document.body);
	fireEvent.mouseDown(document.body);
	fireEvent.click(document.body);
	await vi.waitFor(() => expect(screen.queryByRole('menu', { hidden: true })).toBeNull());
});

test('a menu of actions is not wrapped in a group; a radio group is named by its group heading', async () => {
	render(<Actions />);
	fireEvent.click(trigger());
	const menu = await screen.findByRole('menu', { hidden: true });
	// The only groups are the one the app made, and none holds the whole menu.
	for (const group of within(menu).getAllByRole('group', { hidden: true })) {
		expect(group.contains(within(menu).getByRole('menuitem', { name: 'Log out', hidden: true }))).toBe(false);
	}
	// The head line above the groups is a line, not a group's label.
	expect(within(menu).getByText('Ada Lovelace')).toBeTruthy();
	// The group, and the radio group inside it, both carry the heading's name.
	expect(within(menu).getAllByRole('group', { name: 'Language', hidden: true })).toHaveLength(2);
});

test('sheet: the radio group is named by its group heading', async () => {
	render(<Actions />);
	setDesktop(false);
	fireEvent.click(trigger());
	const sheet = await screen.findByRole('dialog');
	expect(within(sheet).getByRole('radiogroup', { name: 'Language' })).toBeTruthy();
});

test('a radio group with its own aria-label keeps it', async () => {
	render(
		<ResponsiveMenu>
			<ResponsiveMenu.Trigger>Open</ResponsiveMenu.Trigger>
			<ResponsiveMenu.Content title="T">
				<ResponsiveMenu.Group>
					<ResponsiveMenu.Heading>Heading</ResponsiveMenu.Heading>
					<ResponsiveMenu.RadioGroup value="a" onValueChange={() => {}} aria-label="Own name">
						<ResponsiveMenu.Option value="a">A</ResponsiveMenu.Option>
					</ResponsiveMenu.RadioGroup>
				</ResponsiveMenu.Group>
			</ResponsiveMenu.Content>
		</ResponsiveMenu>,
	);
	setDesktop(false);
	fireEvent.click(screen.getByRole('button', { name: 'Open' }));
	expect(within(await screen.findByRole('dialog')).getByRole('radiogroup', { name: 'Own name' })).toBeTruthy();
});

test('a window that crosses md before the sheet opens (one frame) opens nothing', async () => {
	const frames: FrameRequestCallback[] = [];
	vi.stubGlobal('requestAnimationFrame', (frame: FrameRequestCallback) => frames.push(frame));
	render(<Actions />);
	setDesktop(false);
	fireEvent.click(trigger());
	setDesktop(true);
	for (const frame of frames) {
		act(() => frame(0));
	}
	expect(screen.queryByRole('dialog')).toBeNull();
	expect(screen.queryByRole('menu', { hidden: true })).toBeNull();
});
