// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import { Switch } from './switch.web';

afterEach(cleanup);

test('is a switch named by accessibilityLabel; a press flips it, uncontrolled', () => {
	const onCheckedChange = vi.fn<(checked: boolean) => void>();
	render(<Switch accessibilityLabel="Notifications" onCheckedChange={onCheckedChange} />);
	const toggle = screen.getByRole('switch', { name: 'Notifications' });
	expect(toggle.getAttribute('aria-checked')).toBe('false');
	fireEvent.click(toggle);
	expect(toggle.getAttribute('aria-checked')).toBe('true');
	expect(onCheckedChange).toHaveBeenCalledWith(true);
});

test('controlled: it shows `checked` and only asks for the change', () => {
	const onCheckedChange = vi.fn<(checked: boolean) => void>();
	render(<Switch checked accessibilityLabel="x" onCheckedChange={onCheckedChange} />);
	const toggle = screen.getByRole('switch');
	fireEvent.click(toggle);
	expect(onCheckedChange).toHaveBeenCalledWith(false);
	expect(toggle.getAttribute('aria-checked')).toBe('true');
});

test('the two sizes keep their track and thumb pair, so the thumb ends flush', () => {
	const { rerender } = render(<Switch accessibilityLabel="x" checked />);
	const pair = () => {
		const toggle = screen.getByRole('switch');
		return [toggle.className, toggle.querySelector('[data-slot="switch-thumb"]')!.className] as const;
	};
	expect(pair()[0]).toContain('h-5 w-11');
	expect(pair()[1]).toContain('h-4 w-6');
	expect(pair()[1]).toContain('data-checked:translate-x-[calc(100%-8px)]');
	rerender(<Switch accessibilityLabel="x" checked size="sm" />);
	expect(pair()[0]).toContain('h-4 w-7');
	expect(pair()[1]).toContain('h-3 w-4');
});

test('disabled and read only ignore a press; read only stays at full strength', () => {
	const onCheckedChange = vi.fn<(checked: boolean) => void>();
	render(
		<>
			<Switch disabled accessibilityLabel="off" onCheckedChange={onCheckedChange} />
			<Switch readOnly defaultChecked accessibilityLabel="ro" onCheckedChange={onCheckedChange} />
		</>,
	);
	const [off, readOnly] = screen.getAllByRole('switch');
	fireEvent.click(off!);
	fireEvent.click(readOnly!);
	expect(onCheckedChange).not.toHaveBeenCalled();
	expect(off!.hasAttribute('data-disabled')).toBe(true);
	expect(readOnly!.hasAttribute('data-disabled')).toBe(false);
	expect(readOnly!.getAttribute('aria-readonly')).toBe('true');
	expect(readOnly!.getAttribute('aria-checked')).toBe('true');
});

test('invalid sets aria-invalid; extra attributes and classes pass', () => {
	render(<Switch invalid accessibilityLabel="x" title="Why" data-testid="t" className="ml-2" />);
	const toggle = screen.getByRole('switch');
	expect(toggle.getAttribute('aria-invalid')).toBe('true');
	expect(toggle.getAttribute('title')).toBe('Why');
	expect(toggle.getAttribute('data-testid')).toBe('t');
	expect(toggle.className).toContain('ml-2');
});

test('in a native form it submits name and value when on', () => {
	const { container } = render(
		<form>
			<Switch name="a" defaultChecked accessibilityLabel="a" />
			<Switch name="b" accessibilityLabel="b" />
		</form>,
	);
	const data = new FormData(container.querySelector('form')!);
	expect(data.get('a')).toBe('on');
	expect(data.get('b')).toBeNull();
});

test('Switch.Field links the label and the description to the switch; a press on the label flips it', () => {
	render(
		<Switch.Field>
			<Switch.Label>Notifications</Switch.Label>
			<Switch.Description>By e-mail.</Switch.Description>
			<Switch />
		</Switch.Field>,
	);
	const toggle = screen.getByRole('switch', { name: 'Notifications', description: 'By e-mail.' });
	fireEvent.click(screen.getByText('Notifications'));
	expect(toggle.getAttribute('aria-checked')).toBe('true');
});

test('Switch.Field passes disabled and invalid to the switch', () => {
	render(
		<Switch.Field disabled invalid>
			<Switch.Label>Label</Switch.Label>
			<Switch />
		</Switch.Field>,
	);
	const toggle = screen.getByRole('switch');
	expect(toggle.hasAttribute('data-disabled')).toBe(true);
	expect(toggle.hasAttribute('data-invalid')).toBe(true);
});

test('the skeleton has the size of the switch', () => {
	const { container } = render(<Switch.Skeleton size="sm" />);
	expect(container.firstElementChild?.className).toContain('h-4 w-7');
});

test('read only: a press on its label changes nothing either', () => {
	render(
		<Switch.Field>
			<Switch.Label>Fixed</Switch.Label>
			<Switch readOnly defaultChecked />
		</Switch.Field>,
	);
	fireEvent.click(screen.getByText('Fixed'));
	expect(screen.getByRole('switch').getAttribute('aria-checked')).toBe('true');
});
