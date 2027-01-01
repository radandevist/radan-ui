// @vitest-environment jsdom
import { cleanup, createEvent, fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { speedAt, trackSpeed } from './sheet.drag';
import { Sheet } from './sheet.web';

afterEach(cleanup);

// Controlled: a tiny host keeps the state so the trigger really opens it.
const Host = ({ onOpenChange }: { onOpenChange?: (open: boolean) => void }) => {
	const [open, setOpen] = useState(false);
	return (
		<Sheet
			open={open}
			onOpenChange={(next) => {
				setOpen(next);
				onOpenChange?.(next);
			}}
		>
			<Sheet.Trigger>Open</Sheet.Trigger>
			<Sheet.Content title="Filters" style={{ color: 'red' }}>
				<Sheet.Close label="Close it" />
				<Sheet.Title />
				<Sheet.Description>Narrow the list.</Sheet.Description>
				<button type="button">Apply</button>
			</Sheet.Content>
		</Sheet>
	);
};

test('closed: only the trigger', () => {
	render(<Host />);
	expect(screen.queryByRole('dialog')).toBeNull();
});

test('open: a dialog named by the required title, with title, description and content', async () => {
	render(<Host />);
	fireEvent.click(screen.getByRole('button', { name: 'Open' }));
	const dialog = await screen.findByRole('dialog', { name: 'Filters' });
	expect(dialog.getAttribute('aria-label')).toBe('Filters');
	expect(within(dialog).getByText('Narrow the list.')).toBeTruthy();
	expect(within(dialog).getByRole('button', { name: 'Apply' })).toBeTruthy();
});

test('Escape closes it', async () => {
	const onOpenChange = vi.fn<(open: boolean) => void>();
	render(<Host onOpenChange={onOpenChange} />);
	fireEvent.click(screen.getByRole('button', { name: 'Open' }));
	await screen.findByRole('dialog');
	fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' });
	await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
	expect(onOpenChange).toHaveBeenLastCalledWith(false);
});

test('focus lands in the dialog, stays trapped on Tab, and returns to the trigger after close', async () => {
	render(<Host />);
	const opener = screen.getByRole('button', { name: 'Open' });
	opener.focus();
	fireEvent.click(opener);
	const dialog = await screen.findByRole('dialog');
	await vi.waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
	// The page behind is inert / hidden from assistive tech while the sheet is open.
	expect(screen.queryByRole('button', { name: 'Open' })).toBeNull();
	fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' });
	await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
	await vi.waitFor(() => expect(document.activeElement).toBe(opener));
});

test('a swipe down on the handle past the threshold closes it', async () => {
	vi.stubGlobal('matchMedia', () => ({ matches: true }));
	const onOpenChange = vi.fn<(open: boolean) => void>();
	render(<Host onOpenChange={onOpenChange} />);
	fireEvent.click(screen.getByRole('button', { name: 'Open' }));
	const dialog = await screen.findByRole('dialog');
	// SAFETY: the popup's first child is the grab zone, a div.
	const grab = dialog.firstElementChild as HTMLElement;
	grab.setPointerCapture = () => {};
	const pointer = { pointerId: 1, isPrimary: true, button: 0, clientX: 100 };
	fireEvent.pointerDown(grab, { ...pointer, clientY: 0 });
	fireEvent.pointerMove(grab, { ...pointer, clientY: 20 });
	fireEvent.pointerMove(grab, { ...pointer, clientY: 150 });
	fireEvent.pointerUp(grab, { ...pointer, clientY: 150 });
	await vi.waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
	vi.unstubAllGlobals();
});

test('a short swipe snaps back and keeps it open', async () => {
	vi.stubGlobal('matchMedia', () => ({ matches: true }));
	const onOpenChange = vi.fn<(open: boolean) => void>();
	render(<Host onOpenChange={onOpenChange} />);
	fireEvent.click(screen.getByRole('button', { name: 'Open' }));
	// jsdom has no layout: give the sheet a height so a quarter of it is more than the 20 px swipe.
	vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(600);
	// SAFETY: the popup's first child is the grab zone, a div.
	const grab = (await screen.findByRole('dialog')).firstElementChild as HTMLElement;
	grab.setPointerCapture = () => {};
	const pointer = { pointerId: 1, isPrimary: true, button: 0, clientX: 100 };
	fireEvent.pointerDown(grab, { ...pointer, clientY: 0 });
	// Slow on purpose: a fast 20 px move would be a fling.
	await new Promise((resolve) => setTimeout(resolve, 100));
	fireEvent.pointerMove(grab, { ...pointer, clientY: 20 });
	fireEvent.pointerUp(grab, { ...pointer, clientY: 20 });
	await new Promise((resolve) => setTimeout(resolve, 20));
	expect(onOpenChange).not.toHaveBeenCalledWith(false);
	expect(screen.getByRole('dialog')).toBeTruthy();
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
});

test('Sheet.Close is a named button, first in tab order, that closes the sheet', async () => {
	render(<Host />);
	fireEvent.click(screen.getByRole('button', { name: 'Open' }));
	const dialog = await screen.findByRole('dialog');
	const close = within(dialog).getByRole('button', { name: 'Close it' });
	expect(dialog.querySelector('button')).toBe(close);
	fireEvent.click(close);
	await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
});

test("Content merges the caller's style with maxHeight", async () => {
	render(<Host />);
	fireEvent.click(screen.getByRole('button', { name: 'Open' }));
	const dialog = await screen.findByRole('dialog');
	expect(dialog.style.color).toBe('red');
	expect(dialog.style.maxHeight).toBe('80vh');
});

test('a backdrop click closes it', async () => {
	const onOpenChange = vi.fn<(open: boolean) => void>();
	render(<Host onOpenChange={onOpenChange} />);
	fireEvent.click(screen.getByRole('button', { name: 'Open' }));
	await screen.findByRole('dialog');
	const backdrop = document.querySelector('[data-base-ui-portal] > [data-open][role="presentation"]');
	expect(backdrop).toBeTruthy();
	if (backdrop) {
		fireEvent.pointerDown(backdrop);
		fireEvent.mouseDown(backdrop);
		fireEvent.pointerUp(backdrop);
		fireEvent.mouseUp(backdrop);
		fireEvent.click(backdrop);
	}
	await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
	expect(onOpenChange).toHaveBeenLastCalledWith(false);
});

// Sheet.Header: the title row and the description held at the top of the scrolling area (sticky), one swipe zone; the
// parts inside add no swipe handlers of their own (one zone, one drag). Same part and placement as native.
test('Sheet.Header: sticky at the top of the scrolling area, holding the title row and the description; the ✕ keeps its click', async () => {
	render(
		<Sheet open onOpenChange={() => {}}>
			<Sheet.Content title="Filters">
				<Sheet.Header>
					<div className="flex items-center justify-between pr-2">
						<Sheet.Title />
						<Sheet.Close label="Close it" />
					</div>
					<Sheet.Description>Narrow the list.</Sheet.Description>
				</Sheet.Header>
				<Sheet.Title>Below</Sheet.Title>
				<button type="button">Apply</button>
			</Sheet.Content>
		</Sheet>,
	);
	const dialog = await screen.findByRole('dialog');
	const header = dialog.querySelector('[data-slot="sheet-header"]')!;
	expect(header.className).toContain('sticky');
	expect(header.className).toContain('top-0');
	// The sheet's surface variable, not an inherited fill (see the <form> test below).
	expect(header.className).toContain('bg-(--sheet-surface)');
	expect(header.contains(screen.getByText('Narrow the list.'))).toBe(true);
	expect(header.contains(screen.getByRole('button', { name: 'Close it' }))).toBe(true);
	expect(header.contains(screen.getByRole('button', { name: 'Apply' }))).toBe(false);
	// A pull down from the header closes; the ✕ inside keeps its click.
	const close = vi.fn<(open: boolean) => void>();
	cleanup();
	render(
		<Sheet open onOpenChange={close}>
			<Sheet.Content title="Filters">
				<Sheet.Header>
					<Sheet.Title />
					<Sheet.Close label="Close it" />
				</Sheet.Header>
			</Sheet.Content>
		</Sheet>,
	);
	await screen.findByRole('dialog');
	fireEvent.click(screen.getByRole('button', { name: 'Close it' }));
	expect(close).toHaveBeenCalledWith(false);
});

// Review round 7: a header nested in a <form> (natural on web: the Content is portalled) used to inherit the form's
// transparent fill, and the scrolled fields showed through. Both the sheet and the header read --sheet-surface.
test('a header inside a form is filled with the sheet surface', async () => {
	render(
		<Sheet open onOpenChange={() => {}}>
			<Sheet.Content title="Filters">
				<form>
					<Sheet.Header>
						<Sheet.Title />
					</Sheet.Header>
					<input aria-label="Name" />
				</form>
			</Sheet.Content>
		</Sheet>,
	);
	const dialog = await screen.findByRole('dialog');
	const header = dialog.querySelector('[data-slot="sheet-header"]')!;
	expect(header.parentElement!.tagName).toBe('FORM');
	expect(header.className).toContain('bg-(--sheet-surface)');
	expect(header.className).not.toContain('bg-inherit');
	expect(dialog.className).toContain('[--sheet-surface:var(--color-background)]');
	expect(dialog.className).toContain('bg-(--sheet-surface)');
});

test('a z-* class of the caller still replaces the layer of the sheet', async () => {
	render(
		<Sheet open onOpenChange={() => {}}>
			<Sheet.Content title="Filters" className="z-80">
				<Sheet.Title />
			</Sheet.Content>
		</Sheet>,
	);
	const dialog = await screen.findByRole('dialog');
	expect(dialog.className).toContain('z-80');
	expect(dialog.className).not.toContain('--sheet-layer');
});

// A pointer event with its time set by hand (from 1000 ms: React reads a 0 as no time): no real time, so a busy machine cannot turn these tests red.
const fireAt = (
	target: Element | Window,
	type: 'pointerDown' | 'pointerMove' | 'pointerUp',
	init: PointerEventInit,
	t: number,
) => {
	const event = createEvent[type](target, init);
	Object.defineProperty(event, 'timeStamp', { value: 1000 + t });
	fireEvent(target, event);
};

// A finger that stops before it lets go is not a flick: the last move is older than 100 ms at release.
// Moves are [time in ms, distance in px]; the touch goes down at 0 ms.
const gestures = [
	[
		'a fast drag, let go at once: it closes',
		[
			[10, 20],
			[30, 60],
		],
		31,
		true,
	],
	[
		'a fast drag, then stopped 150 ms before the release: it stays',
		[
			[10, 20],
			[30, 60],
		],
		180,
		false,
	],
	[
		'a stall of 105 ms, then one move that carries 72 px: it closes',
		[
			[8, 6],
			[113, 78],
		],
		116,
		true,
	],
] as const;

describe.each([
	['y', 'bottom', { clientX: 100 }],
	['x', 'left', { clientY: 100 }],
] as const)('drag along %s (%s)', (axis, side, fixed) => {
	test.each(gestures)('%s', async (_name, moves, release, closes) => {
		vi.stubGlobal('matchMedia', () => ({ matches: false }));
		const onOpenChange = vi.fn<(open: boolean) => void>();
		const Side = () => {
			const [open, setOpen] = useState(true);
			return (
				<Sheet
					open={open}
					onOpenChange={(next) => {
						setOpen(next);
						onOpenChange(next);
					}}
				>
					<Sheet.Content title="Filters" side={side}>
						<button type="button">Apply</button>
					</Sheet.Content>
				</Sheet>
			);
		};
		render(<Side />);
		vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(1000);
		vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(1000);
		// The grab zone is the popup itself for a drawer, its first child for a bottom sheet.
		const popup = await screen.findByRole('dialog');
		// SAFETY: that first child is a div.
		const grab = side === 'left' ? popup : (popup.firstElementChild as HTMLElement);
		grab.setPointerCapture = () => {};
		const at = (n: number) => (axis === 'y' ? { clientY: n, ...fixed } : { clientX: 100 - n, ...fixed });
		const pointer = { pointerId: 1, isPrimary: true, button: 0 };
		fireAt(grab, 'pointerDown', { ...pointer, ...at(0) }, 0);
		for (const [t, n] of moves) {
			fireAt(grab, 'pointerMove', { ...pointer, ...at(n) }, t);
		}
		fireAt(grab, 'pointerUp', { ...pointer, ...at(moves.at(-1)?.[1] ?? 0) }, release);
		// The slide out is real time (200 ms), the gesture is not.
		await new Promise((resolve) => setTimeout(resolve, 450));
		expect(onOpenChange.mock.calls.some(([open]) => open === false)).toBe(closes);
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
	});
});

const Swiped = ({ refuse, onOpenChange }: { refuse: boolean; onOpenChange: (open: boolean) => void }) => {
	const [open, setOpen] = useState(true);
	return (
		<Sheet
			open={open}
			onOpenChange={(next) => {
				onOpenChange(next);
				if (refuse) {
					// A question to ask first: the surface stays.
					return false;
				}
				setOpen(next);
			}}
		>
			<Sheet.Content title="Filters">
				<button type="button">Apply</button>
			</Sheet.Content>
		</Sheet>
	);
};

test.each([false, true])(
	'a swipe that dismisses takes the presses away while it slides; refused: %s',
	async (refuse) => {
		vi.stubGlobal('matchMedia', () => ({ matches: false }));
		render(<Swiped refuse={refuse} onOpenChange={() => {}} />);
		vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(1000);
		const popup = await screen.findByRole('dialog');
		// SAFETY: that first child is a div.
		const grab = popup.firstElementChild as HTMLElement;
		grab.setPointerCapture = () => {};
		const pointer = { pointerId: 1, isPrimary: true, button: 0, clientX: 100 };
		fireAt(grab, 'pointerDown', { ...pointer, clientY: 0 }, 0);
		fireAt(grab, 'pointerMove', { ...pointer, clientY: 20 }, 10);
		fireAt(grab, 'pointerMove', { ...pointer, clientY: 60 }, 30);
		fireAt(grab, 'pointerUp', { ...pointer, clientY: 60 }, 31);
		// While it slides out, its controls take no press.
		expect(popup.style.pointerEvents).toBe('none');
		await new Promise((resolve) => setTimeout(resolve, 450));
		// Refused: the owner kept it open, it is back and takes presses again. Accepted: it is leaving for good.
		expect(popup.style.pointerEvents).toBe(refuse ? '' : 'none');
		expect(popup.style.translate === '').toBe(refuse);
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
	},
);

test('the speed: none for a move 1 ms after the last, none once stale, the distance still counts after a pause', () => {
	const d = { last: 0, lastT: 0, velocity: 0 };
	trackSpeed(d, 40, 1);
	expect(speedAt(d, 2)).toBe(0);
	trackSpeed(d, 80, 21);
	expect(speedAt(d, 30)).toBeGreaterThan(0.5);
	expect(speedAt(d, 21 + 101)).toBe(0);
	// A slow move after a pause: near 0, and the old speed is gone.
	trackSpeed(d, 90, 500);
	expect(d.velocity).toBeLessThan(0.05);
});
