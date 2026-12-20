// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import { Collapse } from './collapse.web';

afterEach(cleanup);

const room = (container: HTMLElement) => {
	const el = container.firstElementChild;
	if (!(el instanceof HTMLElement)) {
		throw new TypeError('no room');
	}
	return el;
};
const contentOf = (el: HTMLElement) => {
	const content = el.firstElementChild?.firstElementChild;
	if (!(content instanceof HTMLElement)) {
		throw new TypeError('no content');
	}
	return content;
};

test('open: visible, not inert, not aria-hidden, marked open', () => {
	const { container } = render(<Collapse open>hello</Collapse>);
	const el = room(container);
	expect(el.hasAttribute('inert')).toBe(false);
	expect(el.hasAttribute('aria-hidden')).toBe(false);
	expect(el.dataset.open).toBe('true');
	expect(el.dataset.collapse).toBe('x');
	expect(el.dataset.from).toBe('left');
	expect(el.className).toContain('grid-cols-[1fr]');
	expect(screen.getByText('hello')).toBeTruthy();
});

test('closed: stays mounted but inert and aria-hidden, on its 0fr track', () => {
	const { container } = render(<Collapse open={false}>hello</Collapse>);
	const el = room(container);
	expect(el.hasAttribute('inert')).toBe(true);
	expect(el.getAttribute('aria-hidden')).toBe('true');
	expect(el.dataset.open).toBeUndefined();
	expect(el.className).toContain('grid-cols-[0fr]');
	expect(screen.getByText('hello')).toBeTruthy();
});

test('toggling open flips the track and the inert state', () => {
	const { container, rerender } = render(<Collapse open={false}>x</Collapse>);
	rerender(<Collapse open>x</Collapse>);
	expect(room(container).hasAttribute('inert')).toBe(false);
	expect(room(container).className).toContain('grid-cols-[1fr]');
});

test('axis y uses rows and gives back the 16 px gap; from right gives back the right margin', () => {
	const y = render(
		<Collapse open={false} axis="y">
			a
		</Collapse>,
	);
	expect(room(y.container).className).toContain('grid-rows-[0fr]');
	expect(room(y.container).className).toContain('--collapse-gap,16px');
	const r = render(
		<Collapse open={false} from="right">
			b
		</Collapse>,
	);
	expect(room(r.container).className).toContain('margin-right');
});

test('reduced motion: no slide, no blur, 1 ms transitions on the room and the content', () => {
	const { container } = render(<Collapse open={false}>a</Collapse>);
	const content = contentOf(room(container));
	for (const el of [room(container), content]) {
		expect(el.className).toContain('motion-reduce:[transition-duration:1ms]');
	}
	expect(content.className).toContain('motion-reduce:[transform:none]');
	expect(content.className).toContain('motion-reduce:[filter:none]');
});

test('onClosed fires when the closed room ends its own grid transition, and only then', () => {
	const onClosed = vi.fn<() => void>();
	const { container, rerender } = render(
		<Collapse open={false} onClosed={onClosed}>
			a
		</Collapse>,
	);
	const el = room(container);
	fireEvent.transitionEnd(el.firstElementChild!, { propertyName: 'grid-template-columns' });
	fireEvent.transitionEnd(el, { propertyName: 'margin-left' });
	expect(onClosed).not.toHaveBeenCalled();
	fireEvent.transitionEnd(el, { propertyName: 'grid-template-columns' });
	expect(onClosed).toHaveBeenCalledTimes(1);
	rerender(
		<Collapse open onClosed={onClosed}>
			a
		</Collapse>,
	);
	fireEvent.transitionEnd(el, { propertyName: 'grid-template-columns' });
	expect(onClosed).toHaveBeenCalledTimes(1);
});

test('the consumer className comes last', () => {
	const { container } = render(
		<Collapse open className="[--collapse-gap:4px]">
			a
		</Collapse>,
	);
	expect(room(container).className).toContain('[--collapse-gap:4px]');
});

// The real hit test lives in apps/catalog/tests/collapse.spec.ts; jsdom has no layout, so this only pins the classes.
test('the clip never takes a click; the content takes them back only while open', () => {
	for (const axis of ['x', 'y'] as const) {
		const { container, rerender } = render(
			<Collapse open axis={axis}>
				a
			</Collapse>,
		);
		const clip = room(container).firstElementChild!;
		expect(clip.className).toContain('pointer-events-none');
		expect(contentOf(room(container)).className).toContain('pointer-events-auto');
		rerender(
			<Collapse open={false} axis={axis}>
				a
			</Collapse>,
		);
		expect(contentOf(room(container)).className).toContain('pointer-events-none');
		expect(contentOf(room(container)).className).not.toContain('pointer-events-auto');
		cleanup();
	}
});
