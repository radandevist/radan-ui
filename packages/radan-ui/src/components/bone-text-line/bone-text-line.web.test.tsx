// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';

import { BoneTextLine } from './bone-text-line.web';

afterEach(cleanup);

test.each([
	['xs', 'h-4', 'h-3'],
	['sm', 'h-5', 'h-3.5'],
	['md', 'h-5', 'h-4'],
	['lg', 'h-6', 'h-5'],
	['xl', 'h-7', 'h-5'],
	['title', 'h-8', 'h-7'],
] as const)('size %s: box %s, bar %s', (size, box, bar) => {
	const { container } = render(<BoneTextLine size={size} width="w-24" />);
	const outer = container.firstElementChild!;
	const bone = outer.firstElementChild!;
	expect(outer.className).toContain(box);
	expect(outer.className).toContain('items-center');
	expect(bone.className).toContain(bar);
	expect(bone.className).toContain('w-24');
	expect(bone.className).toContain('animate-pulse');
	expect(bone.getAttribute('aria-hidden')).toBe('true');
});

test('width in px sets the box width, the bar fills it', () => {
	const { container } = render(<BoneTextLine width={120} />);
	const outer = container.firstElementChild!;
	expect(outer.getAttribute('style')).toContain('width: 120px');
	expect(outer.firstElementChild!.className).toContain('w-full');
});

test('className reaches the box and the bar, then w-full, the width class and m-0 p-0 (ShopKartOS order)', () => {
	const { container } = render(<BoneTextLine width="w-8" className="h-0.5 rounded-sm" data-x="1" />);
	const outer = container.firstElementChild!;
	const bone = outer.firstElementChild!;
	expect(outer.getAttribute('data-x')).toBe('1');
	expect(outer.className).toContain('h-0.5');
	expect(bone.className).toContain('h-0.5');
	expect(bone.className).toContain('rounded-sm');
	expect(bone.className).not.toContain('h-3');
	expect(bone.className).toContain('w-8');
	expect(bone.className).not.toContain('w-full');
	expect(bone.className).toContain('m-0');
	expect(outer.className).toContain('flex-row');
});
