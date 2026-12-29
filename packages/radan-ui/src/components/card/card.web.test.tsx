// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';

import { BonePill } from '../bone-pill/bone-pill.web';
import { BoneText } from '../bone-text/bone-text.web';
import { Card } from './card.web';

afterEach(cleanup);

const skeleton = (
	<Card.Skeleton>
		<Card.Header.Skeleton>
			<Card.Header.Heading.Skeleton>
				<Card.Header.Icon.Skeleton />
				<Card.Header.Label.Skeleton />
			</Card.Header.Heading.Skeleton>
			<BonePill width="w-14" />
		</Card.Header.Skeleton>
		<Card.Body.Skeleton>
			<BoneText lines={2} size="xs" />
		</Card.Body.Skeleton>
	</Card.Skeleton>
);

test('the real card is the double wall: a bg-card frame with a header row, and a bordered bg-background panel', () => {
	const { container } = render(
		<Card className="extra">
			<Card.Header>
				<Card.Header.Heading>
					<Card.Header.Icon>
						<svg />
					</Card.Header.Icon>
					<Card.Header.Label>title</Card.Header.Label>
				</Card.Header.Heading>
			</Card.Header>
			<Card.Body>body</Card.Body>
		</Card>,
	);
	const surface = container.firstElementChild!;
	for (const cls of ['bg-card', 'rounded-card', 'p-1', 'shadow-raised-control', 'extra']) {
		expect(surface.className).toContain(cls);
	}
	expect(surface.children).toHaveLength(2);
	expect(surface.textContent).toBe('titlebody');
	const [header, body] = [...surface.children];
	expect(header!.className).toContain('px-3 pt-1 pb-2');
	expect(screen.getByText('title').className).toContain('uppercase');
	expect(body!.className).toContain('bg-background');
	expect(body!.className).toContain('rounded-card-body');
	expect(body!.className).toContain('border');
});

test('the label is a span, or a real heading with the same classes through render', () => {
	render(
		<>
			<Card.Header.Label>plain</Card.Header.Label>
			{/* react-doctor-disable-next-line react-doctor/heading-has-content -- the heading's text is its children, drawn into the `render` element */}
			<Card.Header.Label render={<h2 />}>titre</Card.Header.Label>
		</>,
	);
	const span = screen.getByText('plain');
	const heading = screen.getByRole('heading', { level: 2, name: 'titre' });
	expect(span.tagName).toBe('SPAN');
	expect(heading.tagName).toBe('H2');
	expect(heading.className).toBe(span.className);
	expect(heading.className).toContain('uppercase');
});

test('the skeleton is the real surface with one bone per element, no grey block', () => {
	const { container } = render(skeleton);
	const surface = container.querySelector('[aria-busy]')!;
	expect(surface.className).toContain('bg-card');
	expect(surface.className).toContain('rounded-card');
	const bones = [...surface.querySelectorAll('[aria-hidden]')];
	expect(bones).toHaveLength(5); // icon, label, pill, 2 text lines
	for (const bone of bones) {
		expect(bone.className).toContain('animate-pulse');
		expect(bone.textContent).toBe('');
	}
	expect(surface.className).not.toContain('animate-pulse');
	expect(surface.className).toContain('gap-0');
	expect(surface.className).not.toContain('gap-4'); // no gap between the header and the panel, as on the real card
});

test('the skeleton has the same classes as the real card, header and body', () => {
	const real = render(
		<Card>
			<Card.Header>
				<Card.Header.Heading>
					<Card.Header.Icon />
					<Card.Header.Label />
				</Card.Header.Heading>
			</Card.Header>
			<Card.Body />
		</Card>,
	).container.firstElementChild!;
	cleanup();
	const fake = render(
		<Card.Skeleton>
			<Card.Header.Skeleton>
				<Card.Header.Heading.Skeleton>
					<Card.Header.Icon.Skeleton />
					<Card.Header.Label.Skeleton />
				</Card.Header.Heading.Skeleton>
			</Card.Header.Skeleton>
			<Card.Body.Skeleton />
		</Card.Skeleton>,
	).container.querySelector('[aria-busy]')!;
	expect(fake.className).toContain(real.className);
	expect([...fake.children].map((child) => child.className)).toEqual(
		[...real.children].map((child) => child.className),
	);
	// the heading group has the real group's layout, the icon bone the icon slot's size
	const realHeading = real.firstElementChild!.firstElementChild!;
	const fakeHeading = fake.firstElementChild!.firstElementChild!;
	expect(fakeHeading.className).toContain(realHeading.className.replace(' text-muted-foreground', ''));
	expect(fakeHeading.firstElementChild!.className).toContain('size-3.5');
});

test('nested card skeletons add no second status, and the label is overridable', () => {
	render(
		<Card.Skeleton label="Chargement…">
			{skeleton}
			{skeleton}
		</Card.Skeleton>,
	);
	expect(screen.getAllByRole('status')).toHaveLength(1);
	expect(screen.getByRole('status').textContent).toBe('Chargement…');
	expect(document.querySelectorAll('[aria-busy]')).toHaveLength(1);
});

test('the title is an h3 (level set through render), the description a muted p, the footer inside the body', () => {
	render(
		<Card>
			<Card.Body>
				<Card.Title>t3</Card.Title>
				{/* react-doctor-disable-next-line react-doctor/heading-has-content -- the heading's text is its children, drawn into the `render` element */}
				<Card.Title render={<h2 />}>t2</Card.Title>
				<Card.Description>desc</Card.Description>
				<Card.Footer>foot</Card.Footer>
			</Card.Body>
		</Card>,
	);
	expect(screen.getByRole('heading', { level: 3, name: 't3' }).className).toContain('font-medium');
	const h2 = screen.getByRole('heading', { level: 2, name: 't2' });
	expect(h2.className).toBe(screen.getByText('t3').className);
	expect(screen.getByText('desc').tagName).toBe('P');
	expect(screen.getByText('desc').className).toContain('text-muted-foreground');
	const foot = screen.getByText('foot');
	expect(foot.parentElement!.className).toContain('rounded-card-body'); // inside the body
	for (const cls of ['border-t', 'pt-2', 'text-xs', 'text-muted-foreground']) {
		expect(foot.className).toContain(cls);
	}
});

test('title, description and footer skeletons match the real parts: same row classes, bones the line height', () => {
	const real = render(
		<Card>
			<Card.Body>
				<Card.Footer />
			</Card.Body>
		</Card>,
	).container.firstElementChild!.firstElementChild!.firstElementChild!;
	cleanup();
	const { container } = render(
		<Card.Skeleton>
			<Card.Body.Skeleton>
				<Card.Title.Skeleton />
				<Card.Description.Skeleton />
				<Card.Footer.Skeleton />
			</Card.Body.Skeleton>
		</Card.Skeleton>,
	);
	const surface = container.querySelector('[aria-busy]')!;
	expect(surface.firstElementChild!.lastElementChild!.className).toBe(real.className);
	const [title, description] = [...surface.querySelectorAll('[aria-hidden]')];
	// Each bar sits in its text's own line box (same typography, one line tall), so stacked lines keep their gap.
	expect(title!.className).toContain('h-4');
	expect(title!.parentElement!.parentElement!.className).toContain('h-lh');
	expect(title!.parentElement!.parentElement!.className).toContain('text-[15px]');
	expect(description!.className).toContain('h-3');
	expect(description!.parentElement!.parentElement!.className).toContain('h-lh');
	expect(description!.parentElement!.parentElement!.className).toContain('text-xs');
	for (const bone of [title!, description!]) {
		expect(bone.className).not.toContain('h-lh');
		expect(bone.className).toContain('animate-pulse');
	}
});
