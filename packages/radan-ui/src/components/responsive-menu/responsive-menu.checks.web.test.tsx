// @vitest-environment jsdom
import { act, cleanup, createEvent, fireEvent, render, screen, within } from '@testing-library/react';
import { memo, Profiler, useCallback, useRef, useState, type ReactNode } from 'react';
import { afterEach, expect, test, vi } from 'vitest';

import { setDesktop, stubWindow } from './responsive-menu.test-utils';
import { ResponsiveMenu } from './responsive-menu.web';

afterEach(cleanup);
stubWindow();

type Mode = 'sheet' | 'dropdown';
const modes: Mode[] = ['sheet', 'dropdown'];
const trigger = (mode: Mode) => {
	// One trigger: the window's width at the press says which surface opens.
	setDesktop(mode === 'dropdown');
	return screen.getByRole('button', { name: 'Filters' });
};
const open = async (mode: Mode) => {
	fireEvent.click(trigger(mode));
	return mode === 'sheet' ? await screen.findByRole('dialog') : await screen.findByRole('menu', { hidden: true });
};
const box = (mode: Mode, name: RegExp | string) =>
	screen.getByRole(mode === 'sheet' ? 'checkbox' : 'menuitemcheckbox', { name, hidden: true });
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const Menu = ({ children }: { children: ReactNode }) => (
	<ResponsiveMenu>
		<ResponsiveMenu.Trigger>Filters</ResponsiveMenu.Trigger>
		<ResponsiveMenu.Content title="Filters">{children}</ResponsiveMenu.Content>
	</ResponsiveMenu>
);

const statuses = ['draft', 'sent', 'paid'];

/** A filter menu: the exclusive « All » box, one box per status, slow to answer (as a URL update is). */
const Filter = ({ delay = 0, onChange }: { delay?: number; onChange?: (next: string[]) => void }) => {
	const [picked, setPicked] = useState<string[]>([]);
	// The parent's latest answer: each slow update builds on the one before it.
	const latest = useRef<string[]>([]);
	const apply = (update: (now: string[]) => string[]) => {
		const run = () => {
			latest.current = update(latest.current);
			setPicked(latest.current);
			onChange?.(latest.current);
		};
		if (delay > 0) {
			setTimeout(run, delay);
		} else {
			run();
		}
	};
	return (
		<Menu>
			<ResponsiveMenu.CheckboxItem checked={picked.length === 0} onCheckedChange={() => apply(() => [])}>
				<ResponsiveMenu.Item.Label>All statuses</ResponsiveMenu.Item.Label>
			</ResponsiveMenu.CheckboxItem>
			{statuses.map((status) => (
				<ResponsiveMenu.CheckboxItem
					key={status}
					checked={picked.includes(status)}
					onCheckedChange={() =>
						apply((now) => (now.includes(status) ? now.filter((s) => s !== status) : [...now, status]))
					}
				>
					<ResponsiveMenu.Item.Label>{status}</ResponsiveMenu.Item.Label>
				</ResponsiveMenu.CheckboxItem>
			))}
		</Menu>
	);
};

test.each(modes)(
	'%s: a box stays open, is read with its state and calls onCheckedChange with the opposite',
	async (mode) => {
		const onCheckedChange = vi.fn<(checked: boolean) => void>();
		render(
			<Menu>
				<ResponsiveMenu.CheckboxItem checked={false} onCheckedChange={onCheckedChange}>
					<ResponsiveMenu.Item.Label>Sent</ResponsiveMenu.Item.Label>
				</ResponsiveMenu.CheckboxItem>
				<ResponsiveMenu.CheckboxItem checked onCheckedChange={onCheckedChange}>
					<ResponsiveMenu.Item.Label>Paid</ResponsiveMenu.Item.Label>
				</ResponsiveMenu.CheckboxItem>
			</Menu>,
		);
		await open(mode);
		expect(box(mode, /Sent/).getAttribute('aria-checked')).toBe('false');
		expect(box(mode, /Paid/).getAttribute('aria-checked')).toBe('true');
		fireEvent.click(box(mode, /Sent/));
		fireEvent.click(box(mode, /Paid/));
		expect(onCheckedChange.mock.calls).toEqual([[true], [false]]);
		await wait(30);
		// Still open, and the box is always drawn, ticked or not.
		expect(screen.queryByRole(mode === 'sheet' ? 'dialog' : 'menu', { hidden: true })).not.toBeNull();
		expect(document.querySelectorAll('[data-slot=responsive-menu-checkbox]').length).toBeGreaterThanOrEqual(2);
	},
);

test.each(modes)('%s: the box shows the prop only: a parent that refuses keeps the old box', async (mode) => {
	render(
		<Menu>
			<ResponsiveMenu.CheckboxItem checked={false} onCheckedChange={() => {}}>
				<ResponsiveMenu.Item.Label>Sent</ResponsiveMenu.Item.Label>
			</ResponsiveMenu.CheckboxItem>
		</Menu>,
	);
	await open(mode);
	fireEvent.click(box(mode, /Sent/));
	fireEvent.click(box(mode, /Sent/));
	expect(box(mode, /Sent/).getAttribute('aria-checked')).toBe('false');
});

test.each(modes)('%s: ten quick presses are ten changes, none lost, with a slow parent', async (mode) => {
	const onChange = vi.fn<(next: string[]) => void>();
	render(<Filter delay={25} onChange={onChange} />);
	await open(mode);
	for (let i = 0; i < 10; i += 1) {
		fireEvent.click(box(mode, /sent/));
	}
	await wait(150);
	expect(onChange).toHaveBeenCalledTimes(10);
	expect(box(mode, /sent/).getAttribute('aria-checked')).toBe('false');
	// The last one of an odd number ticks it.
	fireEvent.click(box(mode, /sent/));
	await wait(60);
	expect(box(mode, /sent/).getAttribute('aria-checked')).toBe('true');
});

test.each(modes)(
	'%s: « All » is exclusive: it is ticked when nothing else is, and a press on it clears the rest',
	async (mode) => {
		render(<Filter />);
		await open(mode);
		const all = () => box(mode, /All statuses/).getAttribute('aria-checked');
		expect(all()).toBe('true');
		fireEvent.click(box(mode, /draft/));
		fireEvent.click(box(mode, /paid/));
		expect(all()).toBe('false');
		fireEvent.click(box(mode, /All statuses/));
		expect(all()).toBe('true');
		expect(box(mode, /draft/).getAttribute('aria-checked')).toBe('false');
		// Pressed again while ticked: the parent refuses to untick it, it stays.
		fireEvent.click(box(mode, /All statuses/));
		expect(all()).toBe('true');
	},
);

test.each(modes)('%s: a disabled box is reachable, read with its reason and does nothing', async (mode) => {
	const onCheckedChange = vi.fn<(checked: boolean) => void>();
	render(
		<Menu>
			<ResponsiveMenu.CheckboxItem checked={false} onCheckedChange={onCheckedChange} disabled>
				<ResponsiveMenu.Item.Label>Archived</ResponsiveMenu.Item.Label>
				<ResponsiveMenu.Item.Description>Owner only</ResponsiveMenu.Item.Description>
			</ResponsiveMenu.CheckboxItem>
		</Menu>,
	);
	await open(mode);
	const row = box(mode, /Archived/);
	expect(row.getAttribute('aria-disabled')).toBe('true');
	await vi.waitFor(() => expect(row.hasAttribute('aria-describedby')).toBe(true));
	expect(document.getElementById(row.getAttribute('aria-describedby') ?? '')?.textContent).toBe('Owner only');
	fireEvent.click(row);
	expect(onCheckedChange).not.toHaveBeenCalled();
});

test.each(modes)('%s: a press never reaches the pressable row that holds the menu', async (mode) => {
	const onRow = vi.fn<() => void>();
	render(
		// eslint-disable-next-line -- a test row
		<div onClick={onRow}>
			<Menu>
				<ResponsiveMenu.CheckboxItem checked={false} onCheckedChange={() => {}}>
					<ResponsiveMenu.Item.Label>Sent</ResponsiveMenu.Item.Label>
				</ResponsiveMenu.CheckboxItem>
			</Menu>
		</div>,
	);
	await open(mode);
	fireEvent.click(box(mode, /Sent/));
	expect(onRow).not.toHaveBeenCalled();
});

test.each(modes)('%s: a held Enter or Space (key repeat) never flickers a box', async (mode) => {
	const onCheckedChange = vi.fn<(checked: boolean) => void>();
	render(
		<Menu>
			<ResponsiveMenu.CheckboxItem checked={false} onCheckedChange={onCheckedChange}>
				<ResponsiveMenu.Item.Label>Sent</ResponsiveMenu.Item.Label>
			</ResponsiveMenu.CheckboxItem>
		</Menu>,
	);
	await open(mode);
	for (const key of ['Enter', ' ']) {
		const held = createEvent.keyDown(box(mode, /Sent/), { key, repeat: true });
		fireEvent(box(mode, /Sent/), held);
		expect(held.defaultPrevented).toBe(true);
	}
	expect(onCheckedChange).not.toHaveBeenCalled();
});

test('sheet: a press that began during the rise is ignored, a keyboard click is not', async () => {
	const onCheckedChange = vi.fn<(checked: boolean) => void>();
	render(
		<Menu>
			<ResponsiveMenu.CheckboxItem checked={false} onCheckedChange={onCheckedChange}>
				<ResponsiveMenu.Item.Label>Sent</ResponsiveMenu.Item.Label>
			</ResponsiveMenu.CheckboxItem>
		</Menu>,
	);
	await open('sheet');
	const row = box('sheet', /Sent/);
	const down = createEvent.pointerDown(row);
	Object.defineProperty(down, 'timeStamp', { value: performance.now() });
	fireEvent(row, down);
	fireEvent.click(row, { detail: 1 });
	expect(onCheckedChange).not.toHaveBeenCalled();
	fireEvent.click(row, { detail: 0 });
	expect(onCheckedChange).toHaveBeenCalledTimes(1);
});

test.each(modes)('%s: data-*, aria-* land on the row, and a handler is refused by the type', async (mode) => {
	render(
		<Menu>
			<ResponsiveMenu.CheckboxItem
				checked={false}
				onCheckedChange={() => {}}
				data-testid="row-sent"
				aria-label="Sent docs"
			>
				<ResponsiveMenu.Item.Label>Sent</ResponsiveMenu.Item.Label>
			</ResponsiveMenu.CheckboxItem>
			{/* @ts-expect-error only onCheckedChange */}
			<ResponsiveMenu.CheckboxItem checked={false} onCheckedChange={() => {}} onClick={() => {}}>
				<ResponsiveMenu.Item.Label>Other</ResponsiveMenu.Item.Label>
			</ResponsiveMenu.CheckboxItem>
		</Menu>,
	);
	await open(mode);
	expect(screen.getByTestId('row-sent').getAttribute('aria-label')).toBe('Sent docs');
});

test('sheet: boxes in a group are named by its heading, and type-ahead reaches a box', async () => {
	render(
		<Menu>
			<ResponsiveMenu.Group>
				<ResponsiveMenu.Heading>By status</ResponsiveMenu.Heading>
				<ResponsiveMenu.CheckboxItem checked={false} onCheckedChange={() => {}}>
					<ResponsiveMenu.Item.Label>Draft</ResponsiveMenu.Item.Label>
				</ResponsiveMenu.CheckboxItem>
				<ResponsiveMenu.CheckboxItem checked={false} onCheckedChange={() => {}}>
					<ResponsiveMenu.Item.Label>Paid</ResponsiveMenu.Item.Label>
				</ResponsiveMenu.CheckboxItem>
			</ResponsiveMenu.Group>
		</Menu>,
	);
	const dialog = await open('sheet');
	expect(within(dialog).getByRole('group', { name: 'By status' })).toBeTruthy();
	fireEvent.keyDown(box('sheet', /Draft/), { key: 'p' });
	expect(document.activeElement).toBe(box('sheet', /Paid/));
});

test.each(modes)('%s: Escape closes a menu of boxes', async (mode) => {
	render(<Filter />);
	await open(mode);
	fireEvent.click(box(mode, /draft/));
	fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' });
	await vi.waitFor(() => expect(screen.queryByRole(mode === 'sheet' ? 'dialog' : 'menu', { hidden: true })).toBeNull());
});

const Language = ({ onValueChange }: { onValueChange: (value: string) => void }) => {
	const [language, setLanguage] = useState('fr');
	return (
		<Menu>
			<ResponsiveMenu.RadioGroup
				value={language}
				onValueChange={(next) => {
					setLanguage(next);
					onValueChange(next);
				}}
				aria-label="Language"
			>
				<ResponsiveMenu.Option value="fr">
					<ResponsiveMenu.Option.Label>Francais</ResponsiveMenu.Option.Label>
				</ResponsiveMenu.Option>
				<ResponsiveMenu.Option value="en">
					<ResponsiveMenu.Option.Label>English</ResponsiveMenu.Option.Label>
				</ResponsiveMenu.Option>
			</ResponsiveMenu.RadioGroup>
		</Menu>
	);
};

test.each(modes)(
	'%s: a radio group in a menu of actions: checked by value, a press changes it once and closes',
	async (mode) => {
		const onValueChange = vi.fn<(value: string) => void>();
		render(<Language onValueChange={onValueChange} />);
		await open(mode);
		const radio = (name: RegExp) =>
			screen.getByRole(mode === 'sheet' ? 'radio' : 'menuitemradio', { name, hidden: true });
		expect(radio(/Francais/).getAttribute('aria-checked')).toBe('true');
		expect(radio(/English/).getAttribute('aria-checked')).toBe('false');
		expect(
			screen.getByRole(mode === 'sheet' ? 'radiogroup' : 'group', { name: 'Language', hidden: true }),
		).toBeTruthy();
		fireEvent.click(radio(/English/));
		expect(onValueChange.mock.calls).toEqual([['en']]);
		await vi.waitFor(() =>
			expect(screen.queryByRole(mode === 'sheet' ? 'dialog' : 'menu', { hidden: true })).toBeNull(),
		);
		// Reopen: the new value is checked; pressing the checked one changes nothing but closes.
		await open(mode);
		expect(radio(/English/).getAttribute('aria-checked')).toBe('true');
		fireEvent.click(radio(/English/));
		expect(onValueChange).toHaveBeenCalledTimes(1);
	},
);

// One press re-renders the pressed row and nothing else of the menu: rows that the app memoises stay still.
const renders = new Map<string, number>();
const Row = memo(({ id, checked, toggle }: { id: string; checked: boolean; toggle: (id: string) => void }) => {
	// The profiler fires when anything under the row renders: the row itself or the menu's context reaching it.
	return (
		<Profiler
			id={id}
			onRender={() => {
				renders.set(id, (renders.get(id) ?? 0) + 1);
			}}
		>
			<ResponsiveMenu.CheckboxItem checked={checked} onCheckedChange={() => toggle(id)}>
				<ResponsiveMenu.Item.Label>{id}</ResponsiveMenu.Item.Label>
			</ResponsiveMenu.CheckboxItem>
		</Profiler>
	);
});
const Hundred = () => {
	const [picked, setPicked] = useState<Set<string>>(new Set());
	const toggle = useCallback((id: string) => {
		setPicked((now) => {
			const next = new Set(now);
			if (next.has(id)) {
				next.delete(id);
			} else {
				next.add(id);
			}
			return next;
		});
	}, []);
	return (
		<Menu>
			{Array.from({ length: 100 }, (_, i) => `row-${i}`).map((id) => (
				<Row key={id} id={id} checked={picked.has(id)} toggle={toggle} />
			))}
		</Menu>
	);
};

test('sheet: one press re-renders the pressed row only, out of 100', async () => {
	renders.clear();
	render(<Hundred />);
	await open('sheet');
	await act(async () => {});
	const before = new Map(renders);
	fireEvent.click(box('sheet', /^row-42$/));
	await act(async () => {});
	const changed = [...renders.keys()].filter((id) => renders.get(id) !== before.get(id));
	expect(changed).toEqual(['row-42']);
});

test('dropdown: one press re-renders at most the pressed row and a few neighbours, not the list', async () => {
	renders.clear();
	render(<Hundred />);
	await open('dropdown');
	await act(async () => {});
	const before = new Map(renders);
	fireEvent.click(box('dropdown', /^row-42$/));
	await act(async () => {});
	const changed = [...renders.keys()].filter((id) => renders.get(id) !== before.get(id));
	expect(changed).toContain('row-42');
	expect(changed.length).toBeLessThanOrEqual(3);
});

test.each(modes)('%s: an Option passes data-*, aria-* and id to its row, as an Item does', async (mode) => {
	render(
		<Menu>
			<ResponsiveMenu.RadioGroup value="fr" onValueChange={() => {}}>
				<ResponsiveMenu.Option value="fr" data-testid="lang-fr" aria-label="Le francais" id="lang-fr-row">
					<ResponsiveMenu.Option.Label>Francais</ResponsiveMenu.Option.Label>
				</ResponsiveMenu.Option>
			</ResponsiveMenu.RadioGroup>
		</Menu>,
	);
	await open(mode);
	const row = screen.getByTestId('lang-fr');
	expect(row.getAttribute('aria-label')).toBe('Le francais');
	expect(row.id).toBe('lang-fr-row');
});

test('sheet: the arrows move the focus between the rows of a radio group', async () => {
	render(<Language onValueChange={() => {}} />);
	await open('sheet');
	const fr = screen.getByRole('radio', { name: /Francais/, hidden: true });
	const en = screen.getByRole('radio', { name: /English/, hidden: true });
	fr.focus();
	fireEvent.keyDown(fr, { key: 'ArrowDown' });
	expect(document.activeElement).toBe(en);
	fireEvent.keyDown(en, { key: 'ArrowDown' });
	expect(document.activeElement).toBe(fr);
	fireEvent.keyDown(fr, { key: 'ArrowUp' });
	expect(document.activeElement).toBe(en);
});

test.each([
	['left to right', 'ltr', 'ArrowRight', 'ArrowLeft'],
	['right to left', 'rtl', 'ArrowLeft', 'ArrowRight'],
] as const)('sheet: %s, the arrow that points ahead goes to the next radio', async (_name, direction, ahead, back) => {
	render(
		<Menu>
			<ResponsiveMenu.RadioGroup value="a" onValueChange={() => {}}>
				{['a', 'b', 'c'].map((value) => (
					<ResponsiveMenu.Option key={value} value={value}>
						<ResponsiveMenu.Option.Label>Row {value}</ResponsiveMenu.Option.Label>
					</ResponsiveMenu.Option>
				))}
			</ResponsiveMenu.RadioGroup>
		</Menu>,
	);
	await open('sheet');
	const [a, b, c] = ['a', 'b', 'c'].map((value) => screen.getByRole('radio', { name: `Row ${value}`, hidden: true }));
	if (!a || !b || !c) {
		throw new Error('three rows');
	}
	// SAFETY: a radio row sits inside the group's div.
	(a.closest('[role=radiogroup]') as HTMLElement).style.direction = direction;
	a.focus();
	fireEvent.keyDown(a, { key: ahead });
	expect(document.activeElement).toBe(b);
	fireEvent.keyDown(b, { key: back });
	expect(document.activeElement).toBe(a);
	fireEvent.keyDown(a, { key: back });
	expect(document.activeElement).toBe(c);
});

test('sheet: a held Enter inside a field keeps typing (the repeat guard skips fields)', async () => {
	render(
		<Menu>
			<input aria-label="Search" />
			<ResponsiveMenu.CheckboxItem checked={false} onCheckedChange={() => {}}>
				<ResponsiveMenu.Item.Label>Sent</ResponsiveMenu.Item.Label>
			</ResponsiveMenu.CheckboxItem>
		</Menu>,
	);
	await open('sheet');
	const held = createEvent.keyDown(screen.getByLabelText('Search'), { key: ' ', repeat: true });
	fireEvent(screen.getByLabelText('Search'), held);
	expect(held.defaultPrevented).toBe(false);
});
