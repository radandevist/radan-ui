// @vitest-environment jsdom
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { paletteIndex, toInitials } from './avatar.initials';
import { Avatar } from './avatar.web';

// The loader Base UI uses is `new window.Image()`: a stand-in we can finish by hand.
class FakeImage {
	static all: FakeImage[] = [];
	onload: (() => void) | null = null;
	onerror: (() => void) | null = null;
	complete = false;
	naturalWidth = 0;
	src = '';
	constructor() {
		FakeImage.all.push(this);
	}
}

beforeEach(() => {
	FakeImage.all = [];
	vi.stubGlobal('Image', FakeImage);
});
afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
});

// Values taken from the first app's own functions (avatar-initials.ts) on the same names: same letters, same colour.
test.each([
	['Mia Dupont', 'MD', 2],
	['Hugo Simon', 'HS', 6],
	['Elsa Moreau', 'EM', 5],
	['Acme', 'A', 6],
	['', '?', 1],
	['a', 'A', 2],
	['   ', '?', 6],
	['lucas.bertin@example.com', 'LB', 1],
	['tiana@example.com', 'TI', 1],
	['x@y', 'X', 1],
	['山田 太郎', '山太', 2],
	['😀 Party', '😀P', 8],
	['Maximilienne-Alexandrine de la Rochefoucauld-Montmorency', 'MR', 3],
	['Élodie Ñandú', 'ÉÑ', 3],
	['Jean-Claude Van Damme', 'JD', 1],
])('%j gives %s on colour %i, as in the first app', (name, initials, index) => {
	expect(toInitials(name)).toBe(initials);
	expect(paletteIndex(name)).toBe(index);
});

test('an emoji made of several code points stays whole, an accent that is a separate mark stays on its letter', () => {
	expect(toInitials('👨‍👩‍👧 Family')).toBe('👨‍👩‍👧F');
	expect(toInitials('E\u0301lodie')).toBe('E\u0301');
	expect(toInitials('🇲🇬 Madagascar')).toBe('🇲🇬M');
});

test('no picture: the initials, in the colour of the name', () => {
	render(<Avatar name="Mia Dupont" />);
	const initials = screen.getByText('MD');
	expect(initials.parentElement!.className).toContain('bg-[var(--radan-ui-avatar-2)]');
	expect(FakeImage.all).toHaveLength(0);
});

test('hidden from screen readers by default, so a name beside it is not read twice', () => {
	const { container } = render(
		<p>
			<Avatar name="Mia Dupont" /> Mia Dupont
		</p>,
	);
	expect(container.querySelector('[data-slot=avatar]')!.getAttribute('aria-hidden')).toBe('true');
	expect(screen.queryByRole('img')).toBeNull();
});

test('alone, an accessibilityLabel makes it one image with that name', () => {
	render(<Avatar name="Mia Dupont" accessibilityLabel="Mia Dupont, administrator" />);
	expect(screen.getByRole('img', { name: 'Mia Dupont, administrator' })).toBeTruthy();
});

test('person is round and organisation is square; the sizes are the five in use', () => {
	const { container } = render(
		<>
			<Avatar name="a" />
			<Avatar name="a" kind="organisation" size="xl" />
			<Avatar name="a" size="xs" />
		</>,
	);
	const [person, org, tiny] = [...container.querySelectorAll<HTMLElement>('[data-slot=avatar]')];
	expect(person!.className).toContain('rounded-full');
	expect(person!.className).toContain('size-8');
	expect(org!.className).toContain('rounded-[25%]');
	expect(org!.className).toContain('size-14');
	expect(tiny!.className).toContain('size-5');
});

test('a picture: the initials stay while it loads, then it replaces them in the same box', () => {
	const { container } = render(<Avatar name="Mia Dupont" src="/mia.png" />);
	expect(screen.getByText('MD')).toBeTruthy();
	expect(container.querySelector('img')).toBeNull();
	act(() => {
		const loader = FakeImage.all[0]!;
		loader.complete = true;
		loader.naturalWidth = 64;
		loader.onload?.();
	});
	const img = container.querySelector('img')!;
	expect(img.getAttribute('src')).toBe('/mia.png');
	expect(img.getAttribute('alt')).toBe('');
	expect(screen.queryByText('MD')).toBeNull();
	expect(img.parentElement).toBe(container.querySelector('[data-slot=avatar]'));
});

test('a picture that fails keeps the initials', () => {
	const { container } = render(<Avatar name="Mia Dupont" src="/broken.png" />);
	act(() => FakeImage.all[0]!.onerror?.());
	expect(container.querySelector('img')).toBeNull();
	expect(screen.getByText('MD')).toBeTruthy();
});

test('children replace the initials with an icon on a neutral grey, hidden from screen readers', () => {
	const { container } = render(
		<Avatar name="Mia Dupont">
			<Avatar.Icon>
				<svg />
			</Avatar.Icon>
		</Avatar>,
	);
	expect(screen.queryByText('MD')).toBeNull();
	const fallback = container.querySelector('[data-slot=avatar-fallback]')!;
	expect(fallback.className).not.toMatch(/--radan-ui-avatar-\d/);
	expect(fallback.querySelector('[aria-hidden=true]')!.className).toContain('bg-muted-foreground');
	expect(fallback.querySelector('[aria-hidden=true]')).not.toBeNull();
});

test('rest props reach the box', () => {
	render(<Avatar name="x" data-testid="av" className="ring-2" />);
	expect(screen.getByTestId('av').className).toContain('ring-2');
});

test('the skeleton is a bone with the box of the avatar', () => {
	const { container } = render(<Avatar.Skeleton size="xl" kind="organisation" />);
	const bone = container.firstElementChild!;
	expect(bone.getAttribute('aria-hidden')).toBe('true');
	expect(bone.className).toContain('size-14');
	expect(bone.className).toContain('rounded-[25%]');
});

test('a list of 100: only the avatars with a picture load one, and a parent render loads nothing again', () => {
	const rows = Array.from({ length: 100 }, (_, index) => ({
		name: `Person ${index} Family`,
		src: index % 2 === 0 ? `/p${index}.png` : null,
	}));
	const List = ({ n }: { n: number }) => (
		<div data-n={n}>
			{rows.map((row) => (
				<Avatar key={row.name} name={row.name} src={row.src} />
			))}
		</div>
	);
	const { rerender, container } = render(<List n={1} />);
	expect(container.querySelectorAll('[data-slot=avatar]')).toHaveLength(100);
	expect(FakeImage.all).toHaveLength(50);
	rerender(<List n={2} />);
	expect(FakeImage.all).toHaveLength(50);
});

test('null, false or nothing as children still gives the initials, on the colour of the name', () => {
	const { container } = render(
		<>
			<Avatar name="Mia Dupont">{null}</Avatar>
			<Avatar name="Mia Dupont">{false}</Avatar>
		</>,
	);
	expect(screen.getAllByText('MD')).toHaveLength(2);
	for (const fallback of container.querySelectorAll('[data-slot=avatar-fallback]')) {
		expect(fallback.className).toContain('--radan-ui-avatar-2');
	}
});

test('an empty accessibilityLabel is no label: still hidden from screen readers', () => {
	const { container } = render(<Avatar name="Mia Dupont" accessibilityLabel="" />);
	expect(container.querySelector('[data-slot=avatar]')!.getAttribute('aria-hidden')).toBe('true');
	expect(screen.queryByRole('img')).toBeNull();
});

test('a picture that changes never shows the old picture and the initials together', () => {
	const load = (index: number) =>
		act(() => {
			const loader = FakeImage.all[index]!;
			loader.complete = true;
			loader.naturalWidth = 64;
			loader.onload?.();
		});
	const { container, rerender } = render(<Avatar name="Mia Dupont" src="/a.png" />);
	load(0);
	expect(container.querySelector('img')!.getAttribute('src')).toBe('/a.png');
	rerender(<Avatar name="Mia Dupont" src="/b.png" />);
	const img = container.querySelector('img');
	const initials = screen.queryByText('MD');
	expect(img !== null && initials !== null).toBe(false);
	load(FakeImage.all.length - 1);
	expect(container.querySelector('img')!.getAttribute('src')).toBe('/b.png');
	expect(screen.queryByText('MD')).toBeNull();
});

test('the initials are trimmed on the text itself, not on the flex box around it', () => {
	const { container } = render(<Avatar name="Mia Dupont" />);
	const fallback = container.querySelector('[data-slot=avatar-fallback]')!;
	expect(fallback.className).not.toContain('text-box');
	expect(screen.getByText('MD').className).toContain('text-box');
});

test('Avatar.Icon fills the box and takes the colour of its className', () => {
	render(
		<>
			<Avatar name="a">
				<Avatar.Icon>
					<svg />
				</Avatar.Icon>
			</Avatar>
			<Avatar name="b">
				<Avatar.Icon className="bg-primary text-primary-foreground">
					<svg />
				</Avatar.Icon>
			</Avatar>
		</>,
	);
	const [plain, tinted] = [...document.querySelectorAll<HTMLElement>('[data-slot=avatar] [aria-hidden=true]')];
	expect(plain!.className).toContain('bg-muted-foreground');
	expect(plain!.className).toContain('size-full');
	expect(tinted!.className).toContain('bg-primary');
	expect(tinted!.className).not.toContain('bg-muted-foreground');
});
