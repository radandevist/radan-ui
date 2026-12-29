// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, expect, test, vi } from 'vitest';

import { Button } from '../button/button.web';
import { AlertDialog } from './alert-dialog.web';

afterEach(cleanup);

const Host = ({ onOpenChange }: { onOpenChange?: (open: boolean) => void }) => {
	const [open, setOpen] = useState(false);
	return (
		<>
			<button type="button" onClick={() => setOpen(true)}>
				Ask
			</button>
			<AlertDialog
				open={open}
				onOpenChange={(next) => {
					setOpen(next);
					onOpenChange?.(next);
				}}
			>
				<AlertDialog.Content>
					<AlertDialog.Title>Add 3 people?</AlertDialog.Title>
					<AlertDialog.Description>They get the role at once.</AlertDialog.Description>
					<AlertDialog.Body>
						<p>Mia</p>
					</AlertDialog.Body>
					<AlertDialog.Actions>
						<AlertDialog.Close render={<Button variant="outline" />}>Back</AlertDialog.Close>
						<Button>Add 3 people</Button>
					</AlertDialog.Actions>
				</AlertDialog.Content>
			</AlertDialog>
		</>
	);
};

test('an alertdialog named by its title and described by its sentence', async () => {
	render(<Host />);
	fireEvent.click(screen.getByRole('button', { name: 'Ask' }));
	const dialog = await screen.findByRole('alertdialog', { name: 'Add 3 people?' });
	expect(dialog.getAttribute('aria-describedby')).not.toBeNull();
	expect(within(dialog).getByText('They get the role at once.')).toBeTruthy();
});

test('Close answers no, Escape answers no, a click outside does not close it', async () => {
	const onOpenChange = vi.fn<(open: boolean) => void>();
	render(<Host onOpenChange={onOpenChange} />);
	fireEvent.click(screen.getByRole('button', { name: 'Ask' }));
	await screen.findByRole('alertdialog');
	fireEvent.pointerDown(document.body);
	fireEvent.click(document.body);
	expect(onOpenChange).not.toHaveBeenCalled();
	fireEvent.click(screen.getByRole('button', { name: 'Back' }));
	expect(onOpenChange).toHaveBeenLastCalledWith(false);
	fireEvent.click(screen.getByRole('button', { name: 'Ask' }));
	await screen.findByRole('alertdialog');
	fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' });
	await vi.waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
});

test('the body scrolls inside, the actions are outside it', async () => {
	render(<Host />);
	fireEvent.click(screen.getByRole('button', { name: 'Ask' }));
	const dialog = await screen.findByRole('alertdialog');
	const body = dialog.querySelector('[data-slot="alert-dialog-body"]')!;
	expect(body.className).toContain('overflow-y-auto');
	expect(body.contains(screen.getByRole('button', { name: 'Add 3 people' }))).toBe(false);
});
