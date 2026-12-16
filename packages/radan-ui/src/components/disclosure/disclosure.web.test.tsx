// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, expect, test, vi } from 'vitest';

import { dataRowIcon, dataRowList } from '../data-row/data-row.variants';
import { optionIconSheet, optionMeta, sheetOptionBox } from '../responsive-menu/responsive-menu.variants';
import { Disclosure } from './disclosure.web';

afterEach(cleanup);

const icon = <svg data-testid="glyph" viewBox="0 0 24 24" />;
const alert = <svg data-testid="alert" viewBox="0 0 24 24" />;

const Row = (props: Parameters<typeof Disclosure>[0]) => (
	<Disclosure {...props}>
		<Disclosure.Trigger>
			<Disclosure.Icon>{icon}</Disclosure.Icon>
			<Disclosure.Label>Captures</Disclosure.Label>
			<Disclosure.Meta>3 / 20</Disclosure.Meta>
		</Disclosure.Trigger>
		<Disclosure.Content>
			<p>Body</p>
		</Disclosure.Content>
	</Disclosure>
);

const trigger = () => screen.getByRole('button');
const room = () => document.querySelector<HTMLElement>('[data-collapse]')!;
const chevron = () => trigger().querySelector('[data-chevron]')!;

test('uncontrolled: closed by default, a press opens then closes; the chevron turns; onOpenChange gets each state', () => {
	const onOpenChange = vi.fn<(open: boolean) => void>();
	render(<Row onOpenChange={onOpenChange} />);
	expect(trigger().getAttribute('aria-expanded')).toBe('false');
	expect(room().hasAttribute('inert')).toBe(true);
	expect(room().getAttribute('aria-hidden')).toBe('true');
	expect(chevron().getAttribute('class')).not.toContain('rotate-90');
	fireEvent.click(trigger());
	expect(trigger().getAttribute('aria-expanded')).toBe('true');
	expect(room().hasAttribute('inert')).toBe(false);
	expect(chevron().getAttribute('class')).toContain('rotate-90');
	fireEvent.click(trigger());
	expect(trigger().getAttribute('aria-expanded')).toBe('false');
	expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
});

test('defaultOpen starts open', () => {
	render(<Row defaultOpen />);
	expect(trigger().getAttribute('aria-expanded')).toBe('true');
	expect(screen.getByRole('region')).toBeTruthy();
});

test('controlled: the press only asks; the state follows the open prop', () => {
	const onOpenChange = vi.fn<(open: boolean) => void>();
	const { rerender } = render(<Row open={false} onOpenChange={onOpenChange} />);
	fireEvent.click(trigger());
	expect(onOpenChange).toHaveBeenCalledWith(true);
	expect(trigger().getAttribute('aria-expanded')).toBe('false');
	rerender(<Row open onOpenChange={onOpenChange} />);
	expect(trigger().getAttribute('aria-expanded')).toBe('true');
	fireEvent.click(trigger());
	expect(onOpenChange).toHaveBeenLastCalledWith(false);
	expect(trigger().getAttribute('aria-expanded')).toBe('true');
});

test('controlled through state (the app pattern) toggles', () => {
	const App = () => {
		const [open, setOpen] = useState(false);
		return <Row open={open} onOpenChange={setOpen} />;
	};
	render(<App />);
	fireEvent.click(trigger());
	expect(trigger().getAttribute('aria-expanded')).toBe('true');
});

test('a11y: a native button (Enter / Space), aria-controls = the region, the region named by the label', () => {
	render(<Row defaultOpen />);
	const button = trigger();
	expect(button.tagName).toBe('BUTTON');
	expect(button.getAttribute('type')).toBe('button');
	const region = screen.getByRole('region', { name: 'Captures' });
	expect(button.getAttribute('aria-controls')).toBe(region.id);
	expect(region.getAttribute('aria-labelledby')).toBe(screen.getByText('Captures').id);
	expect(button.className).toContain('focus-visible:ring-2');
	expect(button.className).toContain('focus-visible:ring-ring');
	// The glyphs are hidden from readers.
	expect(screen.getByTestId('glyph').parentElement!.getAttribute('aria-hidden')).toBe('true');
	expect(chevron().getAttribute('aria-hidden')).toBe('true');
});

test('two folds get distinct ids', () => {
	render(
		<>
			<Row />
			<Row />
		</>,
	);
	const [a, b] = screen.getAllByRole('button');
	expect(a!.getAttribute('aria-controls')).not.toBe(b!.getAttribute('aria-controls'));
});

test('the library touch row values: 15 px on 20 px, 20 px muted icon 14 px away, 13 px meta, 44 px row', () => {
	render(<Row />);
	expect(sheetOptionBox).toContain('text-[15px]');
	expect(sheetOptionBox).toContain('gap-3.5');
	expect(optionIconSheet).toContain('size-5');
	expect(optionMeta).toContain('text-[13px]');
	for (const cls of ['text-[15px]', 'leading-5', 'gap-3.5', 'py-3', 'px-3.5', 'font-semibold', 'text-foreground']) {
		expect(trigger().className).toContain(cls);
	}
	const slot = screen.getByTestId('glyph').parentElement!;
	expect(slot.className).toBe(`${dataRowIcon} [&_svg]:size-full`);
	const meta = screen.getByText('3 / 20').parentElement!;
	for (const cls of ['text-[13px]', 'font-medium', 'text-muted-foreground', 'flex-1', 'basis-0', 'justify-end']) {
		expect(meta.className).toContain(cls);
	}
	expect(screen.getByText('3 / 20').className).toContain('truncate');
	expect(screen.getByText('Captures').className).toContain('truncate');
});

test('hover and the chevron: the sheet option hover; the chevron is last, 16 px, muted', () => {
	render(<Row />);
	expect(sheetOptionBox).toBeTruthy();
	expect(trigger().className).toContain('hover:bg-secondary');
	expect(trigger().lastElementChild).toBe(chevron());
	for (const cls of ['size-4', 'text-muted-foreground', 'ml-auto']) {
		expect(chevron().getAttribute('class')).toContain(cls);
	}
});

test('meta tones: warning colours the text and its icon, and says it in words; muted is the default', () => {
	render(
		<Disclosure>
			<Disclosure.Trigger>
				<Disclosure.Label>IA</Disclosure.Label>
				<Disclosure.Meta tone="warning">
					3 à vérifier
					<Disclosure.Meta.Icon label="Attention :">{alert}</Disclosure.Meta.Icon>
				</Disclosure.Meta>
			</Disclosure.Trigger>
		</Disclosure>,
	);
	const meta = trigger().querySelector('[data-tone]')!;
	expect(meta.getAttribute('data-tone')).toBe('warning');
	expect(meta.className).toContain('text-status-warning');
	expect(meta.className).not.toContain('text-muted-foreground');
	// The icon goes first whatever the source order; its slot is hidden, its words are read.
	const slot = screen.getByTestId('alert').parentElement!;
	expect(meta.firstElementChild).toBe(slot);
	expect(slot.getAttribute('aria-hidden')).toBe('true');
	expect(slot.className).toContain('size-4');
	expect(screen.getByText('Attention :').className).toBe('sr-only');
	expect(trigger().textContent).toBe('IAAttention :3 à vérifier');
	cleanup();
	render(<Row />);
	expect(trigger().querySelector('[data-tone]')!.getAttribute('data-tone')).toBe('muted');
});

test('without a meta the chevron still sits at the end (ml-auto)', () => {
	render(
		<Disclosure>
			<Disclosure.Trigger>
				<Disclosure.Label>Détails du produit</Disclosure.Label>
			</Disclosure.Trigger>
		</Disclosure>,
	);
	expect(trigger().querySelector('[data-tone]')).toBeNull();
	expect(chevron().getAttribute('class')).toContain('ml-auto');
});

test('Heading: the row look as an h3 (no button, no chevron) naming an always-open content; `render` changes the level', () => {
	render(
		<Disclosure open>
			<Disclosure.Heading>
				<Disclosure.Icon>{icon}</Disclosure.Icon>
				<Disclosure.Label>Détails du produit</Disclosure.Label>
			</Disclosure.Heading>
			<Disclosure.Content>fields</Disclosure.Content>
		</Disclosure>,
	);
	const heading = screen.getByRole('heading', { level: 3 });
	expect(screen.queryByRole('button')).toBeNull();
	expect(heading.querySelector('[data-chevron]')).toBeNull();
	expect(heading.className).toContain('text-[15px]');
	expect(heading.className).not.toContain('hover:');
	expect(screen.getByRole('region', { name: 'Détails du produit' })).toBeTruthy();
	cleanup();
	render(
		<Disclosure open>
			<Disclosure.Heading render={<h2 />}>x</Disclosure.Heading>
		</Disclosure>,
	);
	expect(screen.getByRole('heading', { level: 2 })).toBeTruthy();
});

test('group: the DataRow divided hairline between rows; className reaches every part', () => {
	const { container } = render(
		<Disclosure.Group className="rounded-card border">
			<Row />
			<Row />
		</Disclosure.Group>,
	);
	const group = container.firstElementChild!;
	expect(dataRowList({ variant: 'divided' })).toContain('divide-y divide-border');
	for (const cls of ['divide-y', 'divide-border', 'rounded-card', 'border']) {
		expect(group.className).toContain(cls);
	}
	expect(group.children).toHaveLength(2);
});

test('reduced motion: the chevron does not animate; the content is the library Collapse (instant under reduced motion)', () => {
	render(<Row />);
	expect(chevron().getAttribute('class')).toContain('motion-reduce:transition-none');
	expect(room().dataset.collapse).toBe('y');
	expect(room().className).toContain('motion-reduce:[transition-duration:1ms]');
	expect(room().className).toContain('[--collapse-gap:0px]');
});

test('a part outside a Disclosure throws a clear error', () => {
	vi.spyOn(console, 'error').mockImplementation(() => {});
	expect(() => render(<Disclosure.Trigger>x</Disclosure.Trigger>)).toThrow('inside a <Disclosure>');
});

test('the skeleton: the same group and row frame, one bone per element (icon, label, meta, chevron), same line boxes', () => {
	const { container } = render(
		<Disclosure.Group.Skeleton>
			<Disclosure.Skeleton>
				<Disclosure.Icon.Skeleton />
				<Disclosure.Label.Skeleton />
				<Disclosure.Meta.Skeleton />
			</Disclosure.Skeleton>
		</Disclosure.Group.Skeleton>,
	);
	const region = container.querySelector('[aria-busy]')!;
	expect(screen.getByRole('status').textContent).toBe('Loading…');
	expect(region.className).toContain('divide-y');
	expect(region.className).toContain('gap-0');
	const row = region.firstElementChild!;
	const real = render(<Row />).container.querySelector('button')!;
	for (const cls of row.className.split(' ')) {
		expect(real.className).toContain(cls);
	}
	const bones = region.querySelectorAll('.animate-pulse');
	expect(bones).toHaveLength(4);
	for (const bone of bones) {
		expect(bone.getAttribute('aria-hidden')).toBe('true');
		expect(bone.textContent).toBe('');
	}
	expect(bones[0]!.className).toContain('size-5'); // icon
	expect(bones[1]!.parentElement!.className).toContain('h-5'); // label line box
	expect(bones[2]!.parentElement!.className).toContain('h-5'); // meta line box (13 px on 20 px)
	expect(bones[2]!.parentElement!.parentElement!.className).toContain('justify-end');
	expect(bones[3]!.className).toContain('size-4'); // chevron
	expect(bones[3]!.className).toContain('ml-auto');
});
