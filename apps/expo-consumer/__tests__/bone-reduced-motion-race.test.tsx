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

// Own file: a fresh module registry, so this test owns the first subscription.
test('a change event that arrives before the first query answers wins: the late answer is dropped', async () => {
	let answer: (enabled: boolean) => void = () => undefined;
	let changed: (enabled: boolean) => void = () => undefined;
	jest
		.spyOn(AccessibilityInfo, 'isReduceMotionEnabled')
		.mockReturnValue(new Promise<boolean>((resolve) => (answer = resolve)));
	jest.spyOn(AccessibilityInfo, 'addEventListener').mockImplementation((_event, handler) => {
		changed = handler as (enabled: boolean) => void;
		return { remove: () => undefined };
	});
	await render(
		<View testID="bone">
			<BoneLine />
		</View>,
	);
	await act(async () => changed(true)); // the user turns reduced motion on
	expect(bone().animationName).toEqual(['none']);
	await act(async () => answer(false)); // the stale first answer
	expect(bone().animationName).toEqual(['none']);
});
