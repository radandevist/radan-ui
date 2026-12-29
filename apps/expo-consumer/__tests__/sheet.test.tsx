import { readFileSync } from 'node:fs';

import { Button } from '@radandevist/radan-ui/button';
import { Sheet } from '@radandevist/radan-ui/sheet';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { vars } from 'nativewind';
import { createContext, use, useState } from 'react';
import { AccessibilityInfo, Animated, Text, View } from 'react-native';
import { registerCSS } from 'react-native-css/jest';

const css = readFileSync('node_modules/.cache/tailwind-out.css', 'utf8');
beforeEach(() => {
	registerCSS(css, { inlineVariables: false, inlineRem: 16 });
});

type Host = { type: unknown; props: Record<string, unknown>; children: (Host | string)[]; parent?: Host | null };
const flat = (style: unknown) => Object.assign({}, ...[style].flat(Infinity).filter(Boolean));
const styleOf = (node: unknown) => flat((node as Host).props.style);
const resolved = async (className: string) => {
	await render(<View testID="ref" className={className} />);
	return styleOf(screen.getByTestId('ref'));
};

// The OS "reduce motion" setting, spied before any Sheet mounts (one subscription per module registry).
let setReduced: (enabled: boolean) => void = () => undefined;
beforeAll(() => {
	jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false);
	jest.spyOn(AccessibilityInfo, 'addEventListener').mockImplementation((_event, handler) => {
		setReduced = handler as (enabled: boolean) => void;
		return { remove: () => undefined };
	});
});

// `headed`: the title row and the description in `Sheet.Header` (the fixed top); without, they scroll with the body
// (the old composition, still supported).
const Host = ({
	initial = false,
	onOpenChange,
	maxHeight,
	headed = true,
}: {
	initial?: boolean;
	onOpenChange?: (open: boolean) => void;
	maxHeight?: string;
	headed?: boolean;
}) => {
	const [open, setOpen] = useState(initial);
	return (
		<Sheet
			open={open}
			onOpenChange={(next) => {
				setOpen(next);
				onOpenChange?.(next);
			}}
		>
			<Sheet.Trigger>Open</Sheet.Trigger>
			<Sheet.Content title="Filters" testID="surface" maxHeight={maxHeight} closeLabel="Fermer">
				{headed ? (
					<Sheet.Header>
						<View className="flex-row items-center justify-between pr-2">
							<Sheet.Title />
							<Sheet.Close label="Close it" />
						</View>
						<Sheet.Description>Narrow the list.</Sheet.Description>
					</Sheet.Header>
				) : (
					<>
						<View className="flex-row items-center justify-between pr-2">
							<Sheet.Title />
							<Sheet.Close label="Close it" />
						</View>
						<Sheet.Description>Narrow the list.</Sheet.Description>
					</>
				)}
				<Text>Body</Text>
			</Sheet.Content>
		</Sheet>
	);
};

// The Modal host (RNTL 14 has no UNSAFE_getByType).
const modalUp = () => {
	const walk = (node: Host | string): Host | undefined =>
		typeof node === 'string' ? undefined : node.type === 'Modal' ? node : node.children.map(walk).find(Boolean);
	return walk(screen.container as unknown as Host) !== undefined;
};
const modal = () => {
	const walk = (node: Host | string): Host | undefined =>
		typeof node === 'string' ? undefined : node.type === 'Modal' ? node : node.children.map(walk).find(Boolean);
	const found = walk(screen.container as unknown as Host);
	if (!found) {
		throw new Error('no Modal');
	}
	return found;
};
const layout = async (height: number) =>
	fireEvent(screen.getByTestId('surface'), 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 390, height } } });

test('closed: nothing on screen; the trigger opens it (a button, the open state goes to onOpenChange)', async () => {
	const onOpenChange = jest.fn();
	await render(<Host onOpenChange={onOpenChange} />);
	expect(modalUp()).toBe(false);
	expect(screen.queryByText('Body')).toBeNull();
	await fireEvent.press(screen.getByRole('button', { name: 'Open' }));
	expect(onOpenChange).toHaveBeenCalledWith(true);
	expect(modal().props.visible).toBe(true);
	expect(screen.getByText('Body')).toBeTruthy();
});

test('`render` makes another element the trigger (the web prop): a Button opens the sheet', async () => {
	const Rendered = () => {
		const [open, setOpen] = useState(false);
		return (
			<Sheet open={open} onOpenChange={setOpen}>
				<Sheet.Trigger render={<Button>Filtrer</Button>} />
				<Sheet.Content title="Filters">
					<Text>Body</Text>
				</Sheet.Content>
			</Sheet>
		);
	};
	await render(<Rendered />);
	await fireEvent.press(screen.getByRole('button', { name: 'Filtrer' }));
	expect(screen.getByText('Body')).toBeTruthy();
});

test('the Modal: transparent, no platform animation (the library plays its own), edge to edge; Back (onRequestClose) closes', async () => {
	const onOpenChange = jest.fn();
	await render(<Host initial onOpenChange={onOpenChange} />);
	expect(modal().props).toMatchObject({
		transparent: true,
		animationType: 'none',
		statusBarTranslucent: true,
		navigationBarTranslucent: true,
	});
	await act(async () => (modal().props.onRequestClose as () => void)());
	expect(onOpenChange).toHaveBeenCalledWith(false);
});

test('a11y: the title is a heading drawn from `title`; the surface is modal and its escape gesture closes; the backdrop is a button named closeLabel', async () => {
	const onOpenChange = jest.fn();
	await render(<Host initial onOpenChange={onOpenChange} />);
	expect(screen.getByRole('header', { name: 'Filters' })).toBeTruthy();
	const surface = screen.getByTestId('surface');
	// The modal container holds the surface (and the toast stack drawn over it); the backdrop stays outside.
	const container = surface.parent as unknown as Host;
	expect(container.props).toMatchObject({ accessibilityViewIsModal: true, pointerEvents: 'box-none' });
	expect(surface.props.accessibilityViewIsModal).toBeUndefined();
	await act(async () => (container.props.onAccessibilityEscape as () => void)());
	expect(onOpenChange).toHaveBeenLastCalledWith(false);
	await render(<Host initial onOpenChange={onOpenChange} />);
	// Hidden from VoiceOver by the modal surface (its escape gesture closes instead); TalkBack reaches it.
	const backdrop = screen.getByRole('button', { name: 'Fermer', includeHiddenElements: true });
	expect(styleOf(backdrop)).toMatchObject({ flexGrow: 1 });
	expect(String(styleOf(backdrop).backgroundColor)).toMatch(/0\.35|59/);
	await fireEvent.press(backdrop);
	expect(onOpenChange).toHaveBeenCalledTimes(2);
});

test('Sheet.Close: a 44 px button named by `label`, its drawn cross 20 px and hidden; a press closes', async () => {
	const onOpenChange = jest.fn();
	await render(<Host initial onOpenChange={onOpenChange} />);
	const close = screen.getByRole('button', { name: 'Close it' });
	expect(styleOf(close)).toMatchObject({ width: 44, height: 44 });
	const icon = (close as unknown as Host).children[0] as Host;
	expect(styleOf(icon)).toMatchObject({ width: 20, height: 20 });
	expect(icon.props.accessibilityElementsHidden).toBe(true);
	await fireEvent.press(close);
	expect(onOpenChange).toHaveBeenCalledWith(false);
});

test('the surface: 22 px top corners, the page background, 6 / 8 px padding and 12 px at the bottom (no safe area here); the handle 36 × 4 px in the border colour', async () => {
	const background = (await resolved('bg-background')).backgroundColor;
	const border = (await resolved('bg-border')).backgroundColor;
	await render(<Host initial />);
	const surface = screen.getByTestId('surface').children[0] as unknown as Host;
	expect(styleOf(surface)).toMatchObject({
		borderTopLeftRadius: 22,
		borderTopRightRadius: 22,
		backgroundColor: background,
		paddingTop: 6,
		paddingInline: 8,
		padding: 12, // the bottom's 12 px when the app gives no safe area
	});
	expect(styleOf(surface).paddingBottom).toBeUndefined();
	const grab = (surface.children[0] as Host).children[0] as Host; // inside the fixed top
	expect(styleOf(grab)).toMatchObject({ paddingTop: 10, paddingBottom: 6 });
	expect(styleOf(grab.children[0])).toMatchObject({ width: 36, height: 4, backgroundColor: border });
	// Title and description: their type on the Text itself.
	expect(styleOf(screen.getByText('Filters'))).toMatchObject({ fontSize: 18, paddingInline: 16 });
	expect(String(styleOf(screen.getByText('Filters')).fontWeight)).toBe('600');
	expect(styleOf(screen.getByText('Narrow the list.'))).toMatchObject({ fontSize: 14, paddingInline: 16 });
});

test("the safe area: under the app's SafeAreaProvider (react-native-css's variable) the bottom is 12 px plus the inset", async () => {
	await render(
		<View style={vars({ '--react-native-css-safe-area-inset-bottom': 34 })}>
			<Host initial />
		</View>,
	);
	expect(styleOf(screen.getByTestId('surface').children[0]).paddingBottom).toBe(46);
});

test('maxHeight: 80 % of the window by default; `vh` and `%` are shares of it, `px` points', async () => {
	await render(<Host initial />);
	expect(styleOf(screen.getByTestId('surface')).maxHeight).toBe('80%');
	await render(<Host initial maxHeight="50vh" />);
	expect(styleOf(screen.getByTestId('surface')).maxHeight).toBe('50%');
	await render(<Host initial maxHeight="400px" />);
	expect(styleOf(screen.getByTestId('surface')).maxHeight).toBe(400);
});

test('enter: once laid out, the surface rises its own height over 320 ms and the backdrop fades in, on the native driver', async () => {
	const timing = jest.spyOn(Animated, 'timing');
	try {
		await render(<Host />);
		await fireEvent.press(screen.getByRole('button', { name: 'Open' }));
		expect(timing).not.toHaveBeenCalled(); // waits for the layout
		await layout(300);
		expect(timing).toHaveBeenCalledWith(
			expect.anything(),
			expect.objectContaining({ toValue: 0, duration: 320, useNativeDriver: true }),
		);
		expect(timing).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ toValue: 1, duration: 320 }));
	} finally {
		timing.mockRestore();
	}
});

test('exit before the page comes back: closing plays the 200 ms exit down its height, the Modal stays up until it ends', async () => {
	jest.useFakeTimers();
	const timing = jest.spyOn(Animated, 'timing');
	try {
		await render(<Host />);
		await fireEvent.press(screen.getByRole('button', { name: 'Open' }));
		await layout(300);
		await act(async () => jest.advanceTimersByTime(1000));
		await fireEvent.press(screen.getByRole('button', { name: 'Close it' }));
		expect(timing).toHaveBeenLastCalledWith(expect.anything(), expect.objectContaining({ toValue: 0, duration: 200 }));
		expect(timing).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ toValue: 300, duration: 200 }));
		expect(modal().props.visible).toBe(true); // still covering while it slides out
		await act(async () => jest.advanceTimersByTime(1000));
		expect(modalUp()).toBe(false);
	} finally {
		timing.mockRestore();
		jest.useRealTimers();
	}
});

test('reduced motion: a plain fade, 120 ms in and 100 ms out, nothing slides', async () => {
	await act(async () => setReduced(true));
	const timing = jest.spyOn(Animated, 'timing');
	try {
		await render(<Host />);
		await fireEvent.press(screen.getByRole('button', { name: 'Open' }));
		await layout(300);
		expect(timing.mock.calls.map(([, config]) => config.duration)).toEqual([120]);
		await fireEvent.press(screen.getByRole('button', { name: 'Close it' }));
		expect(timing.mock.calls.map(([, config]) => config.duration)).toEqual([120, 100]);
	} finally {
		timing.mockRestore();
		await act(async () => setReduced(false));
	}
});

// Device report D6: claimed only on a move past the slop, the drag never reached the sheet on an Android phone. The
// zones hold no control, so they take the touch at the down (React Native then also blocks a native scroll view).
test('swipe down on the handle: taken at the touch down; released past 80 px, a quarter or a fling it closes, else it snaps back', async () => {
	const onOpenChange = jest.fn();
	await render(<Host initial onOpenChange={onOpenChange} />);
	await layout(400);
	const grab = (screen.getByTestId('surface').children[0] as unknown as Host).children[0] as Host;
	const on = grab.props as Record<string, (event?: unknown) => unknown>;
	const touch = (x: number, y: number, t: number) => ({ nativeEvent: { pageX: x, pageY: y, timestamp: t } });
	expect(on.onStartShouldSetResponder?.(touch(0, 0, 0))).toBe(true);
	expect(on.onResponderTerminationRequest?.()).toBe(false); // never given up to the scroll view
	await act(async () => on.onResponderMove?.(touch(2, 40, 200)));
	await act(async () => on.onResponderRelease?.(touch(2, 40, 400))); // 40 px, slow
	expect(onOpenChange).not.toHaveBeenCalled();
	on.onStartShouldSetResponder?.(touch(0, 0, 1000));
	await act(async () => on.onResponderMove?.(touch(0, 30, 1020)));
	await act(async () => on.onResponderRelease?.(touch(0, 50, 1040))); // a fling: ~1 px/ms
	expect(onOpenChange).toHaveBeenCalledWith(false);
});

// Outside a `Sheet.Header` the title and the description sit inside the scroll view: a swipe up from them must still
// scroll a long sheet. They claim only a downward move past the 4 px slop, and only while the list is at its top.
test('no Header: the title and the description are swipe zones for a downward move at the list top only; a swipe up scrolls', async () => {
	await render(<Host initial headed={false} />);
	const touch = (x: number, y: number, t: number) => ({ nativeEvent: { pageX: x, pageY: y, timestamp: t } });
	for (const text of ['Filters', 'Narrow the list.']) {
		const on = (screen.getByText(text).parent as unknown as Host).props as Record<string, (event?: unknown) => unknown>;
		expect(on.onStartShouldSetResponder?.(touch(0, 0, 0))).toBe(false);
		expect(on.onMoveShouldSetResponder?.(touch(0, 3, 10))).toBe(false); // inside the slop
		expect(on.onMoveShouldSetResponder?.(touch(0, -20, 20))).toBe(false); // up: the scroll view's
		on.onStartShouldSetResponder?.(touch(0, 0, 30));
		expect(on.onMoveShouldSetResponder?.(touch(10, 6, 40))).toBe(false); // sideways
		on.onStartShouldSetResponder?.(touch(0, 0, 50));
		expect(on.onMoveShouldSetResponder?.(touch(2, 12, 60))).toBe(true); // down at the top: the sheet's
	}
	let scroll = screen.getByText('Body') as unknown as Host;
	while (!scroll.props.onScroll && scroll.parent) {
		scroll = scroll.parent;
	}
	await act(async () =>
		(scroll.props.onScroll as (e: unknown) => void)({ nativeEvent: { contentOffset: { x: 0, y: 120 } } }),
	);
	const on = (screen.getByText('Filters').parent as unknown as Host).props as Record<
		string,
		(event?: unknown) => unknown
	>;
	on.onStartShouldSetResponder?.(touch(0, 0, 100));
	expect(on.onMoveShouldSetResponder?.(touch(0, 30, 120))).toBe(false); // scrolled: a pull down scrolls the list back
});

// Review round 2: the list-top guard outlived a close; the reopened scroll view starts at its top, so must the guard.
test('no Header: scrolled, closed, reopened, a downward swipe on the title drags the sheet again (a long one closes it)', async () => {
	const onOpenChange = jest.fn();
	await render(<Host initial headed={false} onOpenChange={onOpenChange} />);
	await layout(400);
	const touch = (x: number, y: number, t: number) => ({ nativeEvent: { pageX: x, pageY: y, timestamp: t } });
	let scroll = screen.getByText('Body') as unknown as Host;
	while (!scroll.props.onScroll && scroll.parent) {
		scroll = scroll.parent;
	}
	await act(async () =>
		(scroll.props.onScroll as (e: unknown) => void)({ nativeEvent: { contentOffset: { x: 0, y: 120 } } }),
	);
	await fireEvent.press(screen.getByRole('button', { name: 'Close it' }));
	await fireEvent.press(screen.getByRole('button', { name: 'Open' }));
	onOpenChange.mockClear();
	const on = (screen.getByText('Filters').parent as unknown as Host).props as Record<
		string,
		(event?: unknown) => unknown
	>;
	on.onStartShouldSetResponder?.(touch(0, 0, 0));
	expect(on.onMoveShouldSetResponder?.(touch(0, 12, 10))).toBe(true);
	await act(async () => on.onResponderMove?.(touch(0, 200, 100)));
	await act(async () => on.onResponderRelease?.(touch(0, 200, 400)));
	expect(onOpenChange).toHaveBeenCalledWith(false);
});

// Device re-check: inside the scroll view, a pull down on the title closed the sheet 2 times in 13 (the native scroll view
// took it first) and the gap between the title and the ✕ did nothing. The header now sits in the fixed top with the
// handle, one drag zone taken at the touch down; the ✕ keeps its tap; only the body scrolls.
test('Sheet.Header (title row with ✕, description) sits outside the scroll view, in the drag zone taken at the down', async () => {
	const onOpenChange = jest.fn();
	await render(<Host initial onOpenChange={onOpenChange} />);
	await layout(400);
	const inScroll = (text: string) => {
		let node = screen.getByText(text) as unknown as Host | null | undefined;
		while (node) {
			if (node.props.onScroll) {
				return true;
			}
			node = node.parent;
		}
		return false;
	};
	expect(inScroll('Body')).toBe(true);
	expect(inScroll('Filters')).toBe(false);
	expect(inScroll('Narrow the list.')).toBe(false);
	const top = (screen.getByTestId('surface').children[0] as unknown as Host).children[0] as Host;
	const zone = top.props as Record<string, (event?: unknown) => unknown>;
	// The row (title and ✕), its empty gap included, and the description are inside the zone.
	const within = (text: string) => {
		let node = screen.getByText(text) as unknown as Host | null | undefined;
		while (node && node !== top) {
			node = node.parent;
		}
		return node === top;
	};
	expect(within('Filters')).toBe(true);
	expect(within('Narrow the list.')).toBe(true);
	// Inside the Header, the parts add no zone of their own (one zone, one drag).
	expect((screen.getByText('Filters').parent as unknown as Host).props.onMoveShouldSetResponder).toBeUndefined();
	const touch = (x: number, y: number, t: number) => ({ nativeEvent: { pageX: x, pageY: y, timestamp: t } });
	expect(zone.onStartShouldSetResponder?.(touch(0, 0, 0))).toBe(true);
	await act(async () => zone.onResponderMove?.(touch(0, 200, 100)));
	await act(async () => zone.onResponderRelease?.(touch(0, 200, 400)));
	expect(onOpenChange).toHaveBeenCalledWith(false);
});

// Review round 5, at the responder level: the ✕ (deepest) takes the touch at the down; the header zone, its ancestor, is
// asked on each move and claims only a downward move past the 4 px slop. A 2 px wobble leaves the ✕ its tap; a 30 px pull
// from the ✕ is the sheet's (the Pressable gives the touch up).
const pressEvent = (y: number, t: number) => ({
	nativeEvent: { pageX: 10, pageY: y, locationX: 10, locationY: 10 + y, timestamp: t, touches: [], changedTouches: [] },
	currentTarget: { measure: (done: (...box: number[]) => void) => done(0, 0, 44, 44, 0, 0) },
	persist: () => undefined,
});
const headerZone = () =>
	((screen.getByTestId('surface').children[0] as unknown as Host).children[0] as Host).props as Record<
		string,
		(event?: unknown) => unknown
	>;
test('the ✕ in the header keeps its tap: a 2 px move is not claimed by the zone, the release presses it', async () => {
	const onOpenChange = jest.fn();
	await render(<Host initial onOpenChange={onOpenChange} />);
	await layout(400);
	const close = screen.getByRole('button', { name: 'Close it' }).props as Record<string, (event?: unknown) => unknown>;
	expect(close.onStartShouldSetResponder?.(pressEvent(0, 0))).toBe(true);
	await act(async () => close.onResponderGrant?.(pressEvent(0, 0)));
	expect(headerZone().onMoveShouldSetResponder?.({ nativeEvent: { pageX: 10, pageY: 2, timestamp: 10 } })).toBe(false);
	await act(async () => close.onResponderMove?.(pressEvent(2, 10)));
	await act(async () => close.onResponderRelease?.(pressEvent(2, 20)));
	expect(onOpenChange).toHaveBeenCalledWith(false);
});

test("a 30 px pull down that starts on the ✕ is the sheet's: the zone claims it, the ✕ gives it up, the sheet closes", async () => {
	const onOpenChange = jest.fn();
	await render(<Host initial onOpenChange={onOpenChange} />);
	await layout(400);
	const close = screen.getByRole('button', { name: 'Close it' }).props as Record<string, (event?: unknown) => unknown>;
	const zone = headerZone();
	const touch = (y: number, t: number) => ({ nativeEvent: { pageX: 10, pageY: y, timestamp: t } });
	expect(close.onStartShouldSetResponder?.(pressEvent(0, 0))).toBe(true);
	await act(async () => close.onResponderGrant?.(pressEvent(0, 0)));
	// The zone never saw the down (the ✕ took it): its first move is its start.
	expect(zone.onMoveShouldSetResponder?.(touch(1, 5))).toBe(false);
	expect(zone.onMoveShouldSetResponder?.(touch(31, 20))).toBe(true);
	expect(close.onResponderTerminationRequest?.(pressEvent(31, 20))).toBe(true);
	await act(async () => close.onResponderTerminate?.(pressEvent(31, 20)));
	await act(async () => zone.onResponderMove?.(touch(220, 100)));
	await act(async () => zone.onResponderRelease?.(touch(220, 400)));
	expect(onOpenChange).toHaveBeenCalledTimes(1);
	expect(onOpenChange).toHaveBeenCalledWith(false);
});

// Review round 6: the header is drawn by Content in the same render, inside the app's tree: a context the app provides
// around the Sheet reaches a consumer inside the Header (a form context; native used to hand the header up through state
// and lose it). A Header nested deeper stays in place (it scrolls), with a dev warning (once per mount); a second direct one scrolls in place too.
const Form = createContext('none');
const FieldName = () => <Text>{use(Form)}</Text>;
test('a context around the Sheet reaches a consumer inside the Header, drawn on top in the first render', async () => {
	await render(
		<Form value="form ok">
			<Sheet open onOpenChange={() => undefined}>
				<Sheet.Content title="Filters" testID="surface">
					<Sheet.Header>
						<Sheet.Title />
						<FieldName />
					</Sheet.Header>
					<Text>Body</Text>
				</Sheet.Content>
			</Sheet>
		</Form>,
	);
	expect(screen.getByText('form ok')).toBeTruthy();
	let node = screen.getByText('form ok') as unknown as Host | null | undefined;
	while (node && !node.props.onScroll) {
		node = node.parent;
	}
	expect(node).toBeFalsy(); // out of the scroll view
});

test('a Header nested deeper stays in place (scrolls, its context reaches it) with a dev warning once per mount; two direct Headers: the first on top, the second scrolls', async () => {
	const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
	const nested = (body: string) => (
		<Sheet open onOpenChange={() => undefined}>
			<Sheet.Content title="Filters" testID="surface">
				<Form value="nested ok">
					<Sheet.Header>
						<FieldName />
					</Sheet.Header>
				</Form>
				<Text>{body}</Text>
			</Sheet.Content>
		</Sheet>
	);
	const { rerender } = await render(nested('Body'));
	await rerender(nested('Body again'));
	let node = screen.getByText('nested ok') as unknown as Host | null | undefined;
	while (node && !node.props.onScroll) {
		node = node.parent;
	}
	expect(node).toBeTruthy(); // in the scroll view
	expect(warn.mock.calls.filter(([message]) => String(message).includes('direct child'))).toHaveLength(1); // not per render
	warn.mockClear();
	await render(
		<Sheet open onOpenChange={() => undefined}>
			<Sheet.Content title="Filters" testID="surface">
				<Sheet.Header>
					<Text>first</Text>
				</Sheet.Header>
				<Sheet.Header>
					<Text>second</Text>
				</Sheet.Header>
			</Sheet.Content>
		</Sheet>,
	);
	expect(screen.getByText('first')).toBeTruthy();
	let second = screen.getByText('second') as unknown as Host | null | undefined;
	while (second && !second.props.onScroll) {
		second = second.parent;
	}
	expect(second).toBeTruthy(); // the second one scrolls with the body
	expect(warn.mock.calls.filter(([message]) => String(message).includes('direct child'))).toHaveLength(1);
	warn.mockRestore();
});

// Device report D7: the web puts the ✕ on the title line, at the right; the same composition does it here, the title's
// zone giving way to the 44 px button.
test('Sheet.Close beside the title in a row: the title zone shrinks, the ✕ keeps its 44 px', async () => {
	await render(<Host initial />);
	const zone = screen.getByText('Filters').parent as unknown as Host;
	expect(styleOf(zone)).toMatchObject({ flexShrink: 1, minWidth: 0 });
	const row = zone.parent as unknown as Host;
	expect(styleOf(row)).toMatchObject({ flexDirection: 'row', justifyContent: 'space-between' });
	expect(row.children[1]).toBe(screen.getByRole('button', { name: 'Close it' }));
});

test('maxHeight limits a long sheet: the surface gives way inside the 80 % box and the scroll view gets the rest (30 options)', async () => {
	await render(
		<Sheet open onOpenChange={() => undefined}>
			<Sheet.Content title="Long" testID="surface">
				{Array.from({ length: 30 }, (_, index) => (
					<Text key={index}>Option {index}</Text>
				))}
			</Sheet.Content>
		</Sheet>,
	);
	const box = screen.getByTestId('surface');
	expect(styleOf(box).maxHeight).toBe('80%');
	const surface = box.children[0] as unknown as Host;
	expect(styleOf(surface)).toMatchObject({ flexShrink: 1, minHeight: 0 });
	const scroll = surface.children[1] as Host;
	expect(styleOf(scroll)).toMatchObject({ flexShrink: 1, flexGrow: 0, minHeight: 0 });
	expect(screen.getByText('Option 29')).toBeTruthy();
	// ponytail: Jest has no layout engine; that the list really scrolls is checked on a device.
});

test('a release that repeats the last move keeps its speed: a flick of 50 px still closes', async () => {
	const onOpenChange = jest.fn();
	await render(<Host initial onOpenChange={onOpenChange} />);
	await layout(400);
	const grab = (screen.getByTestId('surface').children[0] as unknown as Host).children[0] as Host;
	const on = grab.props as Record<string, (event?: unknown) => unknown>;
	const touch = (x: number, y: number, t: number) => ({ nativeEvent: { pageX: x, pageY: y, timestamp: t } });
	on.onStartShouldSetResponder?.(touch(0, 0, 0));
	on.onMoveShouldSetResponder?.(touch(0, 25, 25));
	await act(async () => on.onResponderMove?.(touch(0, 50, 50)));
	await act(async () => on.onResponderRelease?.(touch(0, 50, 52))); // the lift: same place, 2 ms later
	expect(onOpenChange).toHaveBeenCalledWith(false);
});

test('held still for a moment before the lift is not a fling: it snaps back', async () => {
	const onOpenChange = jest.fn();
	await render(<Host initial onOpenChange={onOpenChange} />);
	await layout(400);
	const grab = (screen.getByTestId('surface').children[0] as unknown as Host).children[0] as Host;
	const on = grab.props as Record<string, (event?: unknown) => unknown>;
	const touch = (x: number, y: number, t: number) => ({ nativeEvent: { pageX: x, pageY: y, timestamp: t } });
	on.onStartShouldSetResponder?.(touch(0, 0, 0));
	on.onMoveShouldSetResponder?.(touch(0, 25, 25));
	await act(async () => on.onResponderMove?.(touch(0, 50, 50)));
	await act(async () => on.onResponderRelease?.(touch(0, 50, 400)));
	expect(onOpenChange).not.toHaveBeenCalled();
});

test('closed before its first layout: the Modal goes at once, nothing slides from off-screen', async () => {
	const timing = jest.spyOn(Animated, 'timing');
	try {
		await render(<Host />);
		await fireEvent.press(screen.getByRole('button', { name: 'Open' }));
		await fireEvent.press(screen.getByRole('button', { name: 'Close it' }));
		expect(timing).not.toHaveBeenCalled();
		expect(modalUp()).toBe(false);
	} finally {
		timing.mockRestore();
	}
});

test('`render`: the element keeps its own press (run first) and its label; children given to the Trigger replace it', async () => {
	const own = jest.fn();
	const Rendered = ({ label }: { label?: string }) => {
		const [open, setOpen] = useState(false);
		return (
			<Sheet open={open} onOpenChange={setOpen}>
				<Sheet.Trigger render={<Button onPress={own}>Filtrer</Button>}>{label}</Sheet.Trigger>
				<Sheet.Content title="Filters">
					<Text>Body</Text>
				</Sheet.Content>
			</Sheet>
		);
	};
	await render(<Rendered />);
	await fireEvent.press(screen.getByRole('button', { name: 'Filtrer' }));
	expect(own).toHaveBeenCalledTimes(1);
	expect(screen.getByText('Body')).toBeTruthy();
	await render(<Rendered label="Trier" />);
	expect(screen.queryByText('Filtrer')).toBeNull();
	await fireEvent.press(screen.getByRole('button', { name: 'Trier' }));
	expect(screen.getByText('Body')).toBeTruthy();
});

test('a first move 1 ms after the touch is no sample: a 40 px move then a slow one does not fling', async () => {
	const onOpenChange = jest.fn();
	await render(<Host initial onOpenChange={onOpenChange} />);
	await layout(400);
	const grab = (screen.getByTestId('surface').children[0] as unknown as Host).children[0] as Host;
	const on = grab.props as Record<string, (event?: unknown) => unknown>;
	const touch = (x: number, y: number, t: number) => ({ nativeEvent: { pageX: x, pageY: y, timestamp: t } });
	on.onStartShouldSetResponder?.(touch(0, 0, 0));
	on.onMoveShouldSetResponder?.(touch(0, 40, 1)); // 40 px/ms if it counted
	await act(async () => on.onResponderMove?.(touch(0, 45, 90)));
	await act(async () => on.onResponderRelease?.(touch(0, 45, 92)));
	expect(onOpenChange).not.toHaveBeenCalled();
});
