// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, expect, test, vi } from 'vitest';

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

test('a11y: a native button (Enter / Space: real keys in apps/catalog/tests/disclosure.spec.ts), aria-controls = the region, the region named by the label', () => {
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
	for (const cls of ['text-[15px]', 'leading-5', 'gap-3.5', 'py-3', 'px-3.5', 'font-semibold', 'text-foreground']) {
		expect(trigger().className).toContain(cls);
	}
	const slot = screen.getByTestId('glyph').parentElement!;
	for (const cls of ['size-5', 'shrink-0', 'text-muted-foreground', '[&_svg]:size-full']) {
		expect(slot.className).toContain(cls);
	}
	const meta = screen.getByText('3 / 20').parentElement!;
	for (const cls of [
		'text-[13px]',
		'font-medium',
		'text-muted-foreground',
		'grow',
		'basis-0',
		'overflow-hidden',
		'justify-end',
	]) {
		expect(meta.className).toContain(cls);
	}
	expect(screen.getByText('3 / 20').className).toContain('truncate');
	expect(screen.getByText('Captures').className).toContain('truncate');
});

test('hover and the chevron: the sheet option hover; the chevron is last, 16 px, muted', () => {
	render(<Row />);
	expect(trigger().className).toContain('hover:bg-secondary');
	expect(trigger().lastElementChild).toBe(chevron());
	for (const cls of ['size-4', 'text-muted-foreground', 'ml-auto']) {
		expect(chevron().getAttribute('class')).toContain(cls);
	}
	// 4 px from the meta: the meta's margin applies only when the chevron follows it (a hidden meta moves nothing).
	expect(chevron().previousElementSibling!.className).toContain('[&:has(+[data-chevron])]:-mr-2.5');
	expect(chevron().getAttribute('class')).not.toMatch(/-ml-/);
});

test('a long label with a warning meta: the warning keeps its width, the label is cut (no overlap)', () => {
	render(
		<Disclosure>
			<Disclosure.Trigger>
				<Disclosure.Icon>{icon}</Disclosure.Icon>
				<Disclosure.Label>Analyse par l'IA des captures du produit</Disclosure.Label>
				<Disclosure.Meta tone="warning">
					<Disclosure.Meta.Icon label="Attention :">{alert}</Disclosure.Meta.Icon>3 à vérifier
				</Disclosure.Meta>
			</Disclosure.Trigger>
		</Disclosure>,
	);
	const meta = trigger().querySelector('[data-tone]')!;
	expect(meta.className).toContain('shrink-0');
	expect(meta.className).toContain('basis-auto');
	expect(meta.className).not.toContain('basis-0');
	expect(meta.className).not.toContain('overflow-hidden');
	const label = screen.getByText("Analyse par l'IA des captures du produit");
	expect(label.className).toContain('truncate');
	expect(label.className).toContain('min-w-0');
	expect(label.className).not.toContain('shrink-0');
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
		<Disclosure open={false}>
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
	// Open whatever `open` says: a Heading does not fold.
	const region = screen.getByRole('region', { name: 'Détails du produit' });
	expect(region.closest('[data-collapse]')!.hasAttribute('inert')).toBe(false);
	cleanup();
	render(
		<Disclosure>
			{/* react-doctor-disable-next-line react-doctor/heading-has-content -- the heading's text is its children, drawn into the `render` element */}
			<Disclosure.Heading render={<h2 />}>x</Disclosure.Heading>
		</Disclosure>,
	);
	expect(screen.getByRole('heading', { level: 2 })).toBeTruthy();
});

test("a Heading with a meta: no chevron follows, so the meta's chevron margin never applies", () => {
	render(
		<Disclosure>
			<Disclosure.Heading>
				<Disclosure.Label>Détails du produit</Disclosure.Label>
				<Disclosure.Meta>Sac de voyage</Disclosure.Meta>
			</Disclosure.Heading>
		</Disclosure>,
	);
	const meta = screen.getByRole('heading').querySelector('[data-tone]')!;
	expect(meta.nextElementSibling).toBeNull();
	expect(meta.className).not.toMatch(/(^| )-m[rl]-/);
});

test('the root is a div, or the element given by `render` (a section)', () => {
	const { container } = render(
		<>
			<Row />
			<Disclosure render={<section />} className="md:border">
				<Disclosure.Trigger>
					<Disclosure.Label>IA</Disclosure.Label>
				</Disclosure.Trigger>
			</Disclosure>
		</>,
	);
	const [plain, section] = [...container.children];
	expect(plain!.tagName).toBe('DIV');
	expect(section!.tagName).toBe('SECTION');
	expect(section!.className).toBe('md:border');
	expect(section!.hasAttribute('data-open')).toBe(false);
});

test('group: the DataRow divided hairline between rows; className reaches every part', () => {
	const { container } = render(
		<Disclosure.Group className="rounded-card border">
			<Row />
			<Row />
		</Disclosure.Group>,
	);
	const group = container.firstElementChild!;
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
	expect(bones[3]!.parentElement!.hasAttribute('data-chevron')).toBe(true); // the meta's 4 px applies
	expect(bones[3]!.parentElement!.className).toContain('size-4'); // chevron
	expect(bones[3]!.parentElement!.className).toContain('ml-auto');
});
