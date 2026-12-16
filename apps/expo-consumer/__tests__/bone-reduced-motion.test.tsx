import { readFileSync } from 'node:fs';

import { BoneLine } from '@radandevist/radan-ui/bone-line';
import { act, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo, View } from 'react-native';
import { registerCSS } from 'react-native-css/jest';

const css = readFileSync('node_modules/.cache/tailwind-out.css', 'utf8');
beforeEach(() => {
	registerCSS(css, { inlineVariables: false, inlineRem: 16 });
});

const flat = (style: unknown) => Object.assign({}, ...[style].flat(Infinity).filter(Boolean));
const bone = () =>
	flat(
		(screen.getByTestId('bone') as unknown as { children: { props: { style: unknown } }[] }).children[0].props.style,
	);

// Under Jest (Reanimated mocked) `animate-pulse` resolves to no style keys, while `animate-none` resolves to
// `animationName: ['none']`: that is what tells the two states apart here. The pulse itself is checked on a device.
// This file owns the first subscription of its module registry: the OS answers before any bone mounts.
test('reduced motion: the bone drops the pulse (animate-none), keeps fill and shape, and follows the OS live', async () => {
	let changed: (enabled: boolean) => void = () => undefined;
	jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
	const listen = jest.spyOn(AccessibilityInfo, 'addEventListener').mockImplementation((_event, handler) => {
		changed = handler as (enabled: boolean) => void;
		return { remove: () => undefined };
	});
	await render(
		<View testID="bone">
			<BoneLine size="sm" width="w-16" />
		</View>,
	);
	await act(async () => {}); // isReduceMotionEnabled resolves
	expect(listen).toHaveBeenCalledWith('reduceMotionChanged', expect.any(Function));
	expect(bone()).toMatchObject({ animationName: ['none'], height: 16, width: 64 });
	expect(String(bone().backgroundColor)).toMatch(/^(#|rgba?\()/);
	await act(async () => changed(false));
	expect(bone().animationName).toBeUndefined();
	await act(async () => changed(true));
	expect(bone().animationName).toEqual(['none']);
});

test('many bones share one OS listener', async () => {
	await render(
		<View>
			<BoneLine />
			<BoneLine />
			<BoneLine />
		</View>,
	);
	expect(jest.mocked(AccessibilityInfo.addEventListener)).toHaveBeenCalledTimes(1);
});
