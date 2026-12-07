// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';

import { errorState, stateTones } from './app-state.variants';
import { ForbiddenState, LoadErrorState, NotFoundState, OfflineState, ServerErrorState } from './app-state.web';

afterEach(cleanup);

const screens = [
	['not_found', NotFoundState, 'neutral', 'zoom-question'],
	['forbidden', ForbiddenState, 'warning', 'lock'],
	['server', ServerErrorState, 'danger', 'server-off'],
	['unknown', LoadErrorState, 'danger', 'alert-triangle'],
	['offline', OfflineState, 'info', 'wifi-off'],
] as const;

test.each(screens)('%s: its icon and tone, an announced block, a named h1, the parts', (kind, Screen, tone, icon) => {
	const { container } = render(
		<Screen>
			<Screen.Title>Heading</Screen.Title>
			<Screen.Description>Sentence</Screen.Description>
			<Screen.Actions>
				<a href="/">Back</a>
			</Screen.Actions>
			<Screen.Details label="Details">raw</Screen.Details>
		</Screen>,
	);
	const block = screen.getByRole(kind === 'offline' ? 'status' : 'alert');
	expect(block.getAttribute('data-kind')).toBe(kind);
	expect(block.className).toBe(errorState.block);
	expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Heading');
	expect(screen.getByRole('link', { name: 'Back' })).toBeTruthy();
	expect(container.querySelector(`.tabler-icon-${icon}`)).toBeTruthy();
	expect(container.querySelector('[aria-hidden] > span:last-child')!.className).toContain(stateTones[tone].tile);
});

test('a not-found screen composed with only the way back has no retry button', () => {
	render(
		<NotFoundState>
			<NotFoundState.Title>Page not found</NotFoundState.Title>
			<NotFoundState.Actions>
				<a href="/">Back to home</a>
			</NotFoundState.Actions>
		</NotFoundState>,
	);
	expect(screen.queryByRole('button')).toBeNull();
});
