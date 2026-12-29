// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import { Chip } from './chip.web';

afterEach(cleanup);

test('is one button named by accessibilityLabel, the cross is hidden from screen readers', () => {
	const onPress = vi.fn<() => void>();
	render(
		<Chip accessibilityLabel="Remove Mia Dupont" onPress={onPress}>
			<Chip.Label>Mia Dupont</Chip.Label>
			<Chip.Remove />
		</Chip>,
	);
	const button = screen.getByRole('button', { name: 'Remove Mia Dupont' });
	expect(button.querySelector('[aria-hidden="true"] svg')).not.toBeNull();
	expect(button.getAttribute('aria-pressed')).toBeNull();
	fireEvent.click(button);
	expect(onPress).toHaveBeenCalledOnce();
});

test('pressed makes it a toggle', () => {
	render(<Chip pressed>+98</Chip>);
	expect(screen.getByRole('button', { name: '+98' }).getAttribute('aria-pressed')).toBe('true');
	cleanup();
	render(<Chip pressed={false}>+98</Chip>);
	expect(screen.getByRole('button', { name: '+98' }).getAttribute('aria-pressed')).toBe('false');
});

test('extra button props and classes reach the button, and onClick still fires', () => {
	const onClick = vi.fn<() => void>();
	render(
		<Chip className="w-20" data-testid="chip" onClick={onClick}>
			x
		</Chip>,
	);
	const button = screen.getByTestId('chip');
	expect(button.className).toContain('w-20');
	fireEvent.click(button);
	expect(onClick).toHaveBeenCalledOnce();
});
