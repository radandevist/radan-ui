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

test('width in px sets the box width, the bar fills it; className overrides the box height only', () => {
	const { container } = render(<BoneTextLine width={120} className="h-lh text-xs" />);
	const outer = container.firstElementChild!;
	expect(outer.getAttribute('style')).toContain('width: 120px');
	expect(outer.className).toContain('h-lh');
	expect(outer.className).not.toContain('h-5');
	expect(outer.firstElementChild!.className).toContain('w-full');
	expect(outer.firstElementChild!.className).not.toContain('text-xs');
});
