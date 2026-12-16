import { readFileSync } from 'node:fs';

import { Sheet } from '@radandevist/radan-ui/sheet';
import { Toast, Toaster, toast } from '@radandevist/radan-ui/toast';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { vars } from 'nativewind';
import { AccessibilityInfo, Animated, Text, View } from 'react-native';
import { registerCSS } from 'react-native-css/jest';

const css = readFileSync('node_modules/.cache/tailwind-out.css', 'utf8');
beforeEach(() => {
	registerCSS(css, { inlineVariables: false, inlineRem: 16 });
});

type Host = { type: unknown; props: Record<string, unknown>; children: (Host | string)[]; parent: Host | null };
const flat = (style: unknown) => Object.assign({}, ...[style].flat(Infinity).filter(Boolean));
const styleOf = (node: unknown) => flat((node as Host).props.style);
const kids = (node: unknown) => (node as Host).children.filter((child): child is Host => typeof child !== 'string');
const resolved = async (className: string) => {
	await render(<View testID="ref" className={className} />);
	return styleOf(screen.getByTestId('ref'));
};

let setReduced: (enabled: boolean) => void = () => undefined;
let announce: jest.SpyInstance;
beforeAll(() => {
	jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false);
	jest.spyOn(AccessibilityInfo, 'addEventListener').mockImplementation((_event, handler) => {
		setReduced = handler as (enabled: boolean) => void;
		return { remove: () => undefined };
	});
	announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => undefined);
});

const labels = {
	default: 'Note',
	success: 'Done',
	error: 'Error',
	warning: 'Warning',
	info: 'Info',
	loading: 'Loading',
};

// The store is the app's one stack: clear it (and its exits) between tests.
beforeEach(() => jest.useFakeTimers());
afterEach(async () => {
	await act(async () => {
		toast.dismiss();
		jest.advanceTimersByTime(1000);
	});
	jest.useRealTimers();
	announce.mockClear();
});

const card = (title: string) => {
	let node: Host | null = screen.getByText(title, { includeHiddenElements: true }) as unknown as Host;
	while (node && styleOf(node).borderRadius !== 20) {
		node = node.parent;
	}
	if (!node) {
		throw new Error(`no card for ${title}`);
	}
	return node;
};
// The Animated.View that carries a card in the stack.
const slotOf = (title: string) => card(title).parent as Host;

// ---------- the presentational card ----------

test('the card: a row, the toast radius (20 px), the popover surface and shadow, 16 / 14 px padding, 12 px gap', async () => {
	const surface = await resolved('bg-popover-surface');
	await render(
		<Toast type="success">
			<Toast.Icon />
			<Toast.Content>
				<Toast.Label>Done</Toast.Label>
				<Toast.Title>Saved</Toast.Title>
				<Toast.Description>3 items</Toast.Description>
			</Toast.Content>
			<Toast.Time>now</Toast.Time>
		</Toast>,
	);
	expect(styleOf(card('Saved'))).toMatchObject({
		flexDirection: 'row',
		borderRadius: 20,
		backgroundColor: surface.backgroundColor,
		paddingInline: 16,
		paddingBlock: 14,
		gap: 12,
	});
	expect(styleOf(card('Saved')).boxShadow).toBeTruthy();
});

test('the type scale, each on its Text: label 11 px uppercase on 14.3 px clear of the time, title 15 px semibold, description 13 px muted, time 12 px in the corner', async () => {
	const muted = (await resolved('text-muted-foreground')).color;
	await render(
		<Toast type="info">
			<Toast.Icon />
			<Toast.Content>
				<Toast.Label>Info</Toast.Label>
				<Toast.Title>Arrived</Toast.Title>
				<Toast.Description>Pick it up</Toast.Description>
			</Toast.Content>
			<Toast.Time>now</Toast.Time>
		</Toast>,
	);
	expect(styleOf(screen.getByText('Info'))).toMatchObject({
		fontSize: 11,
		lineHeight: 14.3,
		textTransform: 'uppercase',
		letterSpacing: 0.88,
		paddingInlineEnd: 72,
		color: muted,
	});
	expect(styleOf(screen.getByText('Arrived'))).toMatchObject({ fontSize: 15, lineHeight: 20.25 });
	expect(String(styleOf(screen.getByText('Arrived')).fontWeight)).toBe('600');
	expect(styleOf(screen.getByText('Pick it up'))).toMatchObject({ fontSize: 13, lineHeight: 18.2, color: muted });
	expect(styleOf(screen.getByText('now'))).toMatchObject({
		position: 'absolute',
		top: 14,
		insetInlineEnd: 16,
		fontSize: 12,
	});
});

test("the tile: 40 px, the theme's rounded-xl, tinted at 15 % of its tone; hidden from the screen reader; each type draws its own shape", async () => {
	const tones = {
		success: 'bg-status-success/15',
		error: 'bg-destructive/15',
		warning: 'bg-status-warning/15',
		info: 'bg-[color:var(--radan-ui-status-open-foreground)]/15',
	} as const;
	const tints = new Set<string>();
	for (const [type, tint] of Object.entries(tones)) {
		const expected = (await resolved(tint)).backgroundColor;
		expect(expected).toBeDefined();
		const radius = (await resolved('rounded-xl')).borderRadius;
		// The references resolve to real values: an unresolved class would make both sides undefined.
		expect(String(expected)).toMatch(/^rgba\(.+, 0\.15\)$/);
		expect(radius).toEqual(expect.any(Number));
		await render(
			<Toast type={type as keyof typeof tones}>
				<Toast.Icon />
				<Toast.Content>
					<Toast.Title>T</Toast.Title>
				</Toast.Content>
			</Toast>,
		);
		const tile = kids(card('T'))[0];
		expect(styleOf(tile)).toMatchObject({ width: 40, height: 40, borderRadius: radius });
		expect(styleOf(tile).backgroundColor).toBe(expected);
		tints.add(String(styleOf(tile).backgroundColor));
		expect(tile?.props.accessibilityElementsHidden).toBe(true);
		expect(kids(tile).length).toBe(1); // the glyph
	}
	expect(tints.size).toBe(4); // one tint per tone, each its own
});

test('a plain card (no tile) keeps its text aligned with the typed ones: 52 px at the start of the column', async () => {
	await render(
		<Toast>
			<Toast.Content>
				<Toast.Title>Plain</Toast.Title>
			</Toast.Content>
		</Toast>,
	);
	expect(styleOf(screen.getByText('Plain').parent)).toMatchObject({ paddingInlineStart: 52, flexGrow: 1 });
	await render(
		<Toast type="success">
			<Toast.Icon />
			<Toast.Content>
				<Toast.Title>Typed</Toast.Title>
			</Toast.Content>
		</Toast>,
	);
	expect(styleOf(screen.getByText('Typed').parent).paddingInlineStart).toBeUndefined();
});

// Device report D10: at 76 px the 44 px chip rose over the corner time. The card's height is checked against the time.
test('the action: a button chip 44 px tall at the bottom right, the card tall enough that it never meets the time', async () => {
	const onPress = jest.fn();
	const radius = (await resolved('rounded-md')).borderRadius;
	await render(
		<Toast>
			<Toast.Content>
				<Toast.Title>Deleted</Toast.Title>
			</Toast.Content>
			<Toast.Time>now</Toast.Time>
			<Toast.Action onPress={onPress}>Undo</Toast.Action>
		</Toast>,
	);
	const chip = screen.getByRole('button', { name: 'Undo' });
	expect(styleOf(chip)).toMatchObject({ height: 44, alignSelf: 'flex-end', paddingInline: 12, borderRadius: radius });
	expect(styleOf(screen.getByText('Undo'))).toMatchObject({ fontSize: 13 });
	const surface = styleOf(card('Deleted'));
	const time = styleOf(screen.getByText('now'));
	// Bottom-aligned chip: its top is the card's height minus the bottom border and padding and its own height.
	const chipTop = surface.minHeight - surface.borderWidth - surface.paddingBlock - styleOf(chip).height;
	const timeBottom = surface.borderWidth + time.top + time.lineHeight;
	expect(chipTop - timeBottom).toBeGreaterThanOrEqual(4);
	await fireEvent.press(chip);
	expect(onPress).toHaveBeenCalled();
});

test('role: none by default; `alert` is an assertive live region announced as an alert, `status` a polite one', async () => {
	await render(
		<Toast>
			<Toast.Content>
				<Toast.Title>Plain</Toast.Title>
			</Toast.Content>
		</Toast>,
	);
	expect(card('Plain').props.accessibilityRole).toBeUndefined();
	await render(
		<Toast role="alert">
			<Toast.Content>
				<Toast.Title>Alert</Toast.Title>
			</Toast.Content>
		</Toast>,
	);
	expect(card('Alert').props).toMatchObject({ accessibilityRole: 'alert', accessibilityLiveRegion: 'assertive' });
	await render(
		<Toast role="status">
			<Toast.Content>
				<Toast.Title>Status</Toast.Title>
			</Toast.Content>
		</Toast>,
	);
	expect(card('Status').props.accessibilityLiveRegion).toBe('polite');
});

// ---------- the Toaster ----------

const App = (props: Partial<Parameters<typeof Toaster>[0]> = {}) => (
	<Toaster labels={labels} containerAriaLabel="Notifications" now="now" {...props} />
);

test('toast.success: the card under the status bar, wide (12 px from the sides), with its word, title, description and time; announced once', async () => {
	await render(<App />);
	await act(async () => {
		toast.success('Saved', { description: '3 items' });
	});
	expect(screen.getByText('Done')).toBeTruthy();
	expect(screen.getByText('3 items')).toBeTruthy();
	expect(screen.getByText('now')).toBeTruthy();
	expect(announce).toHaveBeenCalledTimes(1);
	expect(announce).toHaveBeenCalledWith('Done. Saved. 3 items');
	const frame = slotOf('Saved').parent?.parent as Host;
	expect(styleOf(frame)).toMatchObject({ position: 'absolute', top: 0, paddingInline: 12, paddingBlock: 8 });
	expect(styleOf(frame).paddingTop).toBeUndefined(); // no SafeAreaProvider here: the 8 px alone
	expect(frame.props.pointerEvents).toBe('box-none');
	expect(styleOf(card('Saved'))).toMatchObject({ width: '100%', maxWidth: 560, alignSelf: 'center' });
});

test('it goes on its own after `duration` (4 s by default), playing its 200 ms exit first', async () => {
	const timing = jest.spyOn(Animated, 'timing');
	try {
		await render(<App />);
		await act(async () => {
			toast('Hello');
		});
		await act(async () => jest.advanceTimersByTime(3900));
		expect(screen.getByText('Hello')).toBeTruthy();
		expect(timing).not.toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ toValue: 0 }));
		await act(async () => jest.advanceTimersByTime(700));
		expect(timing).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ toValue: 0, duration: 200 }));
		expect(screen.queryByText('Hello')).toBeNull();
	} finally {
		timing.mockRestore();
	}
});

test("with the app's SafeAreaProvider the stack sits 8 px under the status bar", async () => {
	await render(
		<View style={vars({ '--react-native-css-safe-area-inset-top': 40 })}>
			<App />
		</View>,
	);
	await act(async () => {
		toast('Inset');
	});
	expect(styleOf(slotOf('Inset').parent?.parent).paddingTop).toBe(48);
});

test('a loading toast stays; the same id turns it into success in place (announced again), which then times out', async () => {
	await render(<App duration={1000} />);
	let id: string | number = 0;
	await act(async () => {
		id = toast.loading('Uploading');
	});
	await act(async () => jest.advanceTimersByTime(5000));
	expect(screen.getByText('Uploading')).toBeTruthy();
	await act(async () => {
		toast.success('Uploaded', { id });
	});
	expect(screen.queryByText('Uploading')).toBeNull();
	expect(announce).toHaveBeenLastCalledWith('Done. Uploaded');
	await act(async () => jest.advanceTimersByTime(1500));
	expect(screen.queryByText('Uploaded')).toBeNull();
});

test('the stack: the newest in front, the others behind (14 px lower, 5 % smaller, hidden from the screen reader, not touchable), past `visibleToasts` invisible', async () => {
	// Under reduced motion nothing drops in: the rendered transform is the stack's alone.
	await act(async () => setReduced(true));
	await render(<App visibleToasts={2} />);
	await act(async () => {
		toast('First');
		toast('Second');
		toast('Third');
	});
	const front = slotOf('Third');
	expect(front.props.accessibilityElementsHidden).toBe(false);
	expect(styleOf(front).position).toBe('relative');
	const behind = slotOf('Second');
	expect(behind.props).toMatchObject({ accessibilityElementsHidden: true, pointerEvents: 'none' });
	expect(styleOf(behind).position).toBe('absolute');
	await act(async () => jest.advanceTimersByTime(1000)); // the stack has settled
	const transform = styleOf(behind).transform as Record<string, number>[];
	expect(transform).toEqual(expect.arrayContaining([{ translateY: 14 }, { scale: 0.95 }]));
	expect(styleOf(slotOf('First')).opacity).toBe(0);
	await act(async () => setReduced(false));
});

test('toast.dismiss(id) sends one away; an action runs its onClick, then the toast goes', async () => {
	const onClick = jest.fn();
	await render(<App />);
	let id: string | number = 0;
	await act(async () => {
		id = toast('Keep');
		toast('Deleted', { action: { label: 'Undo', onClick } });
	});
	await fireEvent.press(screen.getByRole('button', { name: 'Undo' }));
	expect(onClick).toHaveBeenCalled();
	await act(async () => jest.advanceTimersByTime(500));
	expect(screen.queryByText('Deleted')).toBeNull();
	await act(async () => {
		toast.dismiss(id);
		jest.advanceTimersByTime(500);
	});
	expect(screen.queryByText('Keep')).toBeNull();
});

test('swipe: a finger down holds the card; up or sideways past 45 px (or a fling) dismisses; a short drag springs back', async () => {
	await render(<App />);
	await act(async () => {
		toast('Swipe me');
	});
	const on = () => slotOf('Swipe me').props as Record<string, (event?: unknown) => unknown>;
	const touch = (x: number, y: number, t: number) => ({ nativeEvent: { pageX: x, pageY: y, timestamp: t } });
	await act(async () => {
		expect(on().onStartShouldSetResponder?.(touch(0, 0, 0))).toBe(true); // a still press is ours: it holds
	});
	await act(async () => jest.advanceTimersByTime(6000)); // held: no timeout
	expect(screen.getByText('Swipe me')).toBeTruthy();
	await act(async () => on().onResponderMove?.(touch(0, -20, 20)));
	await act(async () => on().onResponderRelease?.(touch(0, -20, 2000))); // short, and still for a while: no fling
	expect(screen.getByText('Swipe me')).toBeTruthy();
	on().onStartShouldSetResponder?.(touch(0, 0, 3000));
	await act(async () => on().onResponderMove?.(touch(30, 2, 3300)));
	await act(async () => on().onResponderRelease?.(touch(60, 4, 3600)));
	await act(async () => jest.advanceTimersByTime(500));
	expect(screen.queryByText('Swipe me')).toBeNull();
});

test('a hold pauses the time left and the release resumes it (not a fresh 4 s)', async () => {
	await render(<App />);
	await act(async () => {
		toast('Held');
	});
	const on = () => slotOf('Held').props as Record<string, (event?: unknown) => unknown>;
	const touch = (t: number) => ({ nativeEvent: { pageX: 0, pageY: 0, timestamp: t } });
	await act(async () => jest.advanceTimersByTime(3000)); // 1 s left
	await act(async () => {
		on().onStartShouldSetResponder?.(touch(0));
	});
	await act(async () => jest.advanceTimersByTime(10_000));
	expect(screen.getByText('Held')).toBeTruthy();
	await act(async () => on().onResponderRelease?.(touch(10_000)));
	await act(async () => jest.advanceTimersByTime(900));
	expect(screen.getByText('Held')).toBeTruthy();
	await act(async () => jest.advanceTimersByTime(400)); // past the 1 s left, and its exit
	expect(screen.queryByText('Held')).toBeNull();
});

test('onAutoClose when the time runs out, onDismiss on a swipe or toast.dismiss, neither on its action (as sonner)', async () => {
	await render(<App />);
	const timed = { onAutoClose: jest.fn(), onDismiss: jest.fn() };
	const swiped = { onAutoClose: jest.fn(), onDismiss: jest.fn() };
	const dismissed = { onAutoClose: jest.fn(), onDismiss: jest.fn() };
	const acted = { onAutoClose: jest.fn(), onDismiss: jest.fn() };
	let id: string | number = 0;
	await act(async () => {
		toast('Timed', timed);
	});
	await act(async () => jest.advanceTimersByTime(4500));
	expect(timed.onAutoClose).toHaveBeenCalledWith(expect.objectContaining({ id: expect.anything() }));
	expect(timed.onDismiss).not.toHaveBeenCalled();
	await act(async () => {
		toast('Swiped', swiped);
	});
	const on = slotOf('Swiped').props as Record<string, (event?: unknown) => unknown>;
	const touch = (x: number, t: number) => ({ nativeEvent: { pageX: x, pageY: 0, timestamp: t } });
	on.onStartShouldSetResponder?.(touch(0, 0));
	await act(async () => on.onResponderMove?.(touch(40, 10)));
	await act(async () => on.onResponderRelease?.(touch(80, 20)));
	expect(swiped.onDismiss).toHaveBeenCalledTimes(1);
	expect(swiped.onAutoClose).not.toHaveBeenCalled();
	await act(async () => {
		id = toast('Dismissed', dismissed);
	});
	await act(async () => {
		toast.dismiss(id);
	});
	expect(dismissed.onDismiss).toHaveBeenCalledWith({ id });
	await act(async () => jest.advanceTimersByTime(500));
	await act(async () => {
		toast('Acted', { ...acted, action: { label: 'Undo', onClick: () => undefined } });
	});
	await fireEvent.press(screen.getByRole('button', { name: 'Undo' }));
	await act(async () => jest.advanceTimersByTime(5000));
	expect(acted.onDismiss).not.toHaveBeenCalled();
	expect(acted.onAutoClose).not.toHaveBeenCalled();
});

test('fired again with the same id during its exit: it drops back in and stays its whole time', async () => {
	const timing = jest.spyOn(Animated, 'timing');
	try {
		await render(<App />);
		await act(async () => {
			toast('Again', { id: 'again' });
		});
		await act(async () => {
			toast.dismiss('again');
		});
		timing.mockClear();
		await act(async () => {
			toast('Again', { id: 'again' });
		});
		expect(timing).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ toValue: 1, duration: 400 }));
		await act(async () => jest.advanceTimersByTime(3500));
		expect(screen.getByText('Again')).toBeTruthy();
	} finally {
		timing.mockRestore();
	}
});

test('a toast fired while a Sheet is open shows over the sheet (in its window), once; back in the root view when it closes', async () => {
	const SheetHost = ({ open }: { open: boolean }) => (
		<>
			<App />
			<Sheet open={open} onOpenChange={() => undefined}>
				<Sheet.Content title="Estimation">
					<Text>Sheet body</Text>
				</Sheet.Content>
			</Sheet>
		</>
	);
	const inModal = (title: string) => {
		let node: Host | null = screen.getByText(title, { includeHiddenElements: true }) as unknown as Host;
		while (node && node.type !== 'Modal') {
			node = node.parent;
		}
		return node !== null;
	};
	const view = await render(<SheetHost open />);
	await act(async () => {
		toast.success('Saved from the sheet', { action: { label: 'Undo', onClick: () => undefined } });
	});
	// Inside the sheet's VoiceOver-modal container: the card and its action are reachable (not hidden), once.
	expect(screen.getAllByText('Saved from the sheet')).toHaveLength(1);
	let node: Host | null = screen.getByRole('button', { name: 'Undo' }) as unknown as Host;
	while (node && node.props.accessibilityViewIsModal !== true) {
		node = node.parent;
	}
	expect(node).not.toBeNull();
	expect(inModal('Saved from the sheet')).toBe(true);
	expect(announce).toHaveBeenCalledTimes(1);
	await view.rerender(<SheetHost open={false} />);
	await act(async () => jest.advanceTimersByTime(300)); // the sheet's exit
	expect(screen.getAllByText('Saved from the sheet', { includeHiddenElements: true })).toHaveLength(1);
	expect(inModal('Saved from the sheet')).toBe(false);
	expect(announce).toHaveBeenCalledTimes(1); // moving windows does not announce it again
});

test('the loading spinner takes its colour as a prop: the muted foreground', async () => {
	const muted = (await resolved('text-muted-foreground')).color;
	await render(
		<Toast type="loading">
			<Toast.Icon />
			<Toast.Content>
				<Toast.Title>Wait</Toast.Title>
			</Toast.Content>
		</Toast>,
	);
	const spinner = kids(kids(card('Wait'))[0])[0];
	expect(spinner?.props.color).toBe(muted);
});

test('only the front card takes a drag', async () => {
	await render(<App />);
	await act(async () => {
		toast('Back');
		toast('Front');
	});
	expect(slotOf('Front').props.onMoveShouldSetResponder).toEqual(expect.any(Function));
	expect(slotOf('Back').props.onMoveShouldSetResponder).toBeUndefined();
});

test('motion: drops in over 400 ms on the native driver; reduced motion is a 120 ms fade in and a 100 ms fade out, nothing slides', async () => {
	const timing = jest.spyOn(Animated, 'timing');
	try {
		await render(<App />);
		await act(async () => {
			toast('Moving');
		});
		expect(timing).toHaveBeenCalledWith(
			expect.anything(),
			expect.objectContaining({ toValue: 1, duration: 400, useNativeDriver: true }),
		);
		await act(async () => {
			toast.dismiss();
			jest.advanceTimersByTime(1000);
		});
		timing.mockClear();
		await act(async () => setReduced(true));
		await act(async () => {
			toast('Still');
		});
		expect(timing.mock.calls.map(([, config]) => config.duration)).toEqual([120]);
		const enterY = (styleOf(slotOf('Still')).transform as Record<string, number>[])[0];
		expect(enterY).toEqual({ translateY: 0 });
		await act(async () => {
			toast.dismiss();
		});
		expect(timing.mock.calls.map(([, config]) => config.duration)).toEqual([120, 100]);
	} finally {
		timing.mockRestore();
		await act(async () => setReduced(false));
	}
});

test("theme: the app's theme, never the OS's: `dark` turns the cards dark", async () => {
	const light = (await resolved('bg-popover-surface')).backgroundColor;
	await render(<App theme="dark" />);
	await act(async () => {
		toast('Night');
	});
	expect(styleOf(card('Night')).backgroundColor).not.toBe(light);
});

// ---------- the skeleton ----------

test('skeleton: a busy region on the real surface, one bone per part in the real line boxes', async () => {
	await render(
		<Toast type="success">
			<Toast.Icon />
			<Toast.Content>
				<Toast.Label>Done</Toast.Label>
				<Toast.Title>Saved</Toast.Title>
				<Toast.Description>3 items</Toast.Description>
			</Toast.Content>
			<Toast.Time>now</Toast.Time>
			<Toast.Action>Undo</Toast.Action>
		</Toast>,
	);
	const real = styleOf(card('Saved'));
	const tileRadius = styleOf(kids(card('Saved'))[0]).borderRadius;
	const line = (text: string) => styleOf(screen.getByText(text)).lineHeight;
	const heights = { label: line('Done'), title: line('Saved'), description: line('3 items'), time: line('now') };
	const chip = styleOf(screen.getByRole('button', { name: 'Undo' })).height;
	await render(
		<Toast.Skeleton label="Chargement…">
			<Toast.Icon.Skeleton />
			<Toast.Content.Skeleton>
				<Toast.Label.Skeleton />
				<Toast.Title.Skeleton />
				<Toast.Description.Skeleton />
			</Toast.Content.Skeleton>
			<Toast.Time.Skeleton />
			<Toast.Action.Skeleton />
		</Toast.Skeleton>,
	);
	const region = screen.getByLabelText('Chargement…', { hidden: true });
	expect(region.props.accessibilityState).toMatchObject({ busy: true });
	const { boxShadow: _shadow, ...frame } = real;
	expect(styleOf(region)).toMatchObject(frame);
	const [icon, content, time, action] = kids(region);
	expect(styleOf(icon)).toMatchObject({ width: 40, height: 40, borderRadius: tileRadius });
	const [label, title, description] = kids(content);
	expect(styleOf(label).height).toBe(heights.label);
	expect(styleOf(title).height).toBe(heights.title);
	expect(styleOf(description).height).toBe(heights.description);
	expect(styleOf(time)).toMatchObject({ height: heights.time, position: 'absolute', top: 14 });
	expect(styleOf(action).height).toBe(chip);
});

test('a card that goes while pressed (drawn again in a Sheet window) does not keep its time frozen', async () => {
	const onAutoClose = jest.fn();
	const SheetHost = ({ open }: { open: boolean }) => (
		<>
			<App />
			<Sheet open={open} onOpenChange={() => undefined}>
				<Sheet.Content title="Estimation">
					<Text>Sheet body</Text>
				</Sheet.Content>
			</Sheet>
		</>
	);
	const view = await render(<SheetHost open={false} />);
	await act(async () => {
		toast('Pressed', { onAutoClose });
	});
	const on = slotOf('Pressed').props as Record<string, (event?: unknown) => unknown>;
	await act(async () => {
		on.onStartShouldSetResponder?.({ nativeEvent: { pageX: 0, pageY: 0, timestamp: 0 } }); // held
	});
	await view.rerender(<SheetHost open />); // the stack moves into the sheet: the pressed card unmounts
	await act(async () => jest.advanceTimersByTime(4500));
	expect(onAutoClose).toHaveBeenCalledTimes(1);
});

test("a toast fired before the Toaster's first effect gets its word and the Toaster's duration", async () => {
	const onAutoClose = jest.fn();
	await act(async () => {
		toast.success('Early', { onAutoClose });
	});
	expect(announce).not.toHaveBeenCalled(); // waits for the labels
	await render(<App duration={1000} />);
	expect(announce).toHaveBeenCalledWith('Done. Early');
	await act(async () => jest.advanceTimersByTime(1100));
	expect(onAutoClose).toHaveBeenCalledTimes(1);
});

// Device report D9: the warning and error glyphs take the web's (Tabler's) triangle and octagon, one 2 px bar per side.
test('the warning glyph is a triangle and the error one an octagon, outlined in their tone', async () => {
	for (const [type, sides] of [
		['warning', 3],
		['error', 8],
	] as const) {
		const ink = (await resolved(type === 'warning' ? 'border-status-warning' : 'border-destructive')).borderColor;
		await render(
			<Toast type={type}>
				<Toast.Icon />
				<Toast.Content>
					<Toast.Title>T</Toast.Title>
				</Toast.Content>
			</Toast>,
		);
		const glyph = kids(kids(card('T'))[0])[0];
		const bars = kids(glyph).filter((child) => styleOf(child).borderTopWidth === 2);
		expect(bars).toHaveLength(sides);
		for (const bar of bars) {
			expect(styleOf(bar)).toMatchObject({ position: 'absolute', height: 0, borderColor: ink });
		}
	}
});

// Device re-check: the font's « ! » dot touched the triangle's base. The mark is drawn; its dot stays 2 px clear of the base
// stroke, and every corner gets a round 2 px dot (no notch where the bars meet).
test('warning glyph: the drawn « ! » sits inside, its dot 2 px clear of the base stroke; round corners', async () => {
	await render(
		<Toast type="warning">
			<Toast.Icon />
			<Toast.Content>
				<Toast.Title>T</Toast.Title>
			</Toast.Content>
		</Toast>,
	);
	const parts = kids(kids(kids(card('T'))[0])[0]);
	const base = parts.find(
		(part) => styleOf(part).borderTopWidth === 2 && JSON.stringify(styleOf(part).transform) === '[{"rotate":"0deg"}]',
	);
	const corners = parts.filter(
		(part) => styleOf(part).borderWidth === 1 && styleOf(part).width === 2 && styleOf(part).left !== 9,
	);
	const stem = parts.find((part) => styleOf(part).borderLeftWidth === 2);
	const dot = parts.find((part) => styleOf(part).borderWidth === 1 && styleOf(part).left === 9);
	expect(corners).toHaveLength(3);
	expect(styleOf(stem)).toMatchObject({ top: 7.5, height: 3.5, left: 9 });
	const baseTop = styleOf(base).top as number;
	const dotBottom = (styleOf(dot).top as number) + 2;
	expect(styleOf(stem).top + styleOf(stem).height).toBeLessThan(styleOf(dot).top as number);
	expect(baseTop - dotBottom).toBeGreaterThanOrEqual(2);
});
