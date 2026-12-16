import { readFileSync } from 'node:fs';

import { Collapse } from '@radandevist/radan-ui/collapse';
import { act, render, screen } from '@testing-library/react-native';
import { StrictMode } from 'react';
import { AccessibilityInfo, LayoutAnimation, Platform, Text, View } from 'react-native';
import { registerCSS } from 'react-native-css/jest';

const css = readFileSync('node_modules/.cache/tailwind-out.css', 'utf8');
beforeEach(() => {
	registerCSS(css, { inlineVariables: false, inlineRem: 16 });
});

const flat = (style: unknown) => Object.assign({}, ...[style].flat(Infinity).filter(Boolean));
type Host = { props: Record<string, unknown> };
// The room is the first host View inside the test wrapper.
const room = () => (screen.getByTestId('w') as unknown as { children: Host[] }).children[0];

// The OS "reduce motion" setting: off at first, switched by the captured listener. Spied before any Collapse mounts (the
// store subscribes once per module registry, i.e. once in this file).
let setReduced: (enabled: boolean) => void = () => undefined;
beforeAll(() => {
	jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false);
	jest.spyOn(AccessibilityInfo, 'addEventListener').mockImplementation((_event, handler) => {
		setReduced = handler as (enabled: boolean) => void;
		return { remove: () => undefined };
	});
});

const Y = ({ open, onClosed, className }: { open: boolean; onClosed?: () => void; className?: string }) => (
	<View testID="w">
		<Collapse axis="y" open={open} onClosed={onClosed} className={className}>
			<Text>Body</Text>
		</Collapse>
	</View>
);

test('open: natural size, heard, touchable; the content is mounted', async () => {
	await render(<Y open />);
	expect(room().props.accessibilityElementsHidden).toBe(false);
	expect(room().props.importantForAccessibility).toBe('auto');
	expect(room().props.pointerEvents).toBe('auto');
	expect(flat(room().props.style)).toEqual({ overflow: 'hidden' });
	expect(screen.getByText('Body')).toBeTruthy();
});

test('closed (y): mounted but clipped to no height, the 16 px gap given back, hidden from the screen reader, not touchable', async () => {
	await render(<Y open={false} />);
	expect(room().props.accessibilityElementsHidden).toBe(true);
	expect(room().props.importantForAccessibility).toBe('no-hide-descendants');
	expect(room().props.pointerEvents).toBe('none');
	expect(flat(room().props.style)).toMatchObject({ height: 0, overflow: 'hidden', marginTop: -16 });
	expect(screen.getByText('Body', { includeHiddenElements: true })).toBeTruthy();
	expect(screen.queryByText('Body')).toBeNull();
});

// No height either: Yoga measures the content at the 0 px width, its text wraps a word per line and a free height grew
// the hidden room hundreds of dp tall, pushing everything after it off the screen (device report D1).
test('closed (x): no width and no height, 8 px given back on the side it comes from', async () => {
	await render(
		<View testID="w">
			<Collapse open={false}>
				<Text>Left</Text>
			</Collapse>
		</View>,
	);
	expect(flat(room().props.style)).toMatchObject({ width: 0, height: 0, flexDirection: 'row', marginLeft: -8 });
	await render(
		<View testID="w">
			<Collapse open={false} from="right">
				<Text>Right</Text>
			</Collapse>
		</View>,
	);
	expect(flat(room().props.style)).toMatchObject({ width: 0, height: 0, justifyContent: 'flex-end', marginRight: -8 });
});

test('the gap given back follows --collapse-gap, as on the web', async () => {
	await render(<Y open={false} className="[--collapse-gap:4px]" />);
	expect(flat(room().props.style).marginTop).toBe(-4);
});

test('the height animates: LayoutAnimation 420 ms (y) / 340 ms (x) on a change, never on mount', async () => {
	const next = jest.spyOn(LayoutAnimation, 'configureNext');
	await render(<Y open={false} />);
	expect(next).not.toHaveBeenCalled();
	await screen.rerender(<Y open />);
	expect(next).toHaveBeenCalledTimes(1);
	expect(next.mock.calls[0]?.[0]).toMatchObject({ duration: 420 });
	next.mockClear();
	await render(
		<View testID="w">
			<Collapse open={false}>
				<Text>x</Text>
			</Collapse>
		</View>,
	);
	await screen.rerender(
		<View testID="w">
			<Collapse open>
				<Text>x</Text>
			</Collapse>
		</View>,
	);
	expect(next.mock.calls[0]?.[0]).toMatchObject({ duration: 340 });
	next.mockRestore();
});

// `onClosed` runs on the component's own clock: the room's duration plus one frame (420 + 17 ms on `y`).
const settle = async (ms: number) => act(async () => jest.advanceTimersByTime(ms));

test('onClosed: once when a close has ended (duration + one frame); not for an open, not when a reopen or an unmount cuts the close', async () => {
	jest.useFakeTimers();
	const onClosed = jest.fn();
	await render(<Y open onClosed={onClosed} />);
	await screen.rerender(<Y open={false} onClosed={onClosed} />);
	await settle(436);
	expect(onClosed).not.toHaveBeenCalled();
	await settle(1);
	expect(onClosed).toHaveBeenCalledTimes(1);
	await screen.rerender(<Y open onClosed={onClosed} />);
	await settle(1000);
	expect(onClosed).toHaveBeenCalledTimes(1); // an open is not a close
	await screen.rerender(<Y open={false} onClosed={onClosed} />);
	await settle(200);
	await screen.rerender(<Y open onClosed={onClosed} />);
	await settle(1000);
	expect(onClosed).toHaveBeenCalledTimes(1); // reopened before the end
	await screen.rerender(<Y open={false} onClosed={onClosed} />);
	await screen.unmount();
	await settle(1000);
	expect(onClosed).toHaveBeenCalledTimes(1); // unmounted before the end
	jest.useRealTimers();
});

test('StrictMode: one animation and one onClosed per close (no configureNext while rendering)', async () => {
	jest.useFakeTimers();
	const next = jest.spyOn(LayoutAnimation, 'configureNext');
	const onClosed = jest.fn();
	const strict = (open: boolean) => (
		<StrictMode>
			<Y open={open} onClosed={onClosed} />
		</StrictMode>
	);
	await render(strict(true));
	expect(next).not.toHaveBeenCalled();
	await screen.rerender(strict(false));
	expect(next).toHaveBeenCalledTimes(1);
	await settle(1000);
	expect(onClosed).toHaveBeenCalledTimes(1);
	next.mockRestore();
	jest.useRealTimers();
});

test('a test run without animations (Platform.isDisableAnimations): no LayoutAnimation, onClosed once, at once', async () => {
	const next = jest.spyOn(LayoutAnimation, 'configureNext');
	const onClosed = jest.fn();
	const disabled = jest.spyOn(Platform, 'isDisableAnimations', 'get').mockReturnValue(true);
	try {
		await render(<Y open onClosed={onClosed} />);
		await screen.rerender(<Y open={false} onClosed={onClosed} />);
		expect(next).not.toHaveBeenCalled();
		expect(onClosed).toHaveBeenCalledTimes(1);
		expect(flat(room().props.style)).toMatchObject({ height: 0 });
	} finally {
		disabled.mockRestore();
		next.mockRestore();
	}
});

test('reduced motion: no animation, the close ends at once (onClosed), nothing on mount', async () => {
	const next = jest.spyOn(LayoutAnimation, 'configureNext');
	const onClosed = jest.fn();
	await act(async () => setReduced(true));
	await render(<Y open={false} onClosed={onClosed} />);
	expect(onClosed).not.toHaveBeenCalled();
	await screen.rerender(<Y open onClosed={onClosed} />);
	await screen.rerender(<Y open={false} onClosed={onClosed} />);
	expect(next).not.toHaveBeenCalled();
	expect(onClosed).toHaveBeenCalledTimes(1);
	await act(async () => setReduced(false));
	await screen.rerender(<Y open onClosed={onClosed} />);
	expect(next).toHaveBeenCalledTimes(1); // follows the OS live
	next.mockRestore();
});
