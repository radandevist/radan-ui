import {
	Fragment,
	createContext,
	useCallback,
	useContext,
	useId,
	useLayoutEffect,
	useMemo,
	useState,
	useSyncExternalStore,
	type ReactNode,
} from 'react';
import { Pressable, Text, View } from 'react-native';

import { cn } from '../../lib/cn';
import { useIsCurrentScreen } from '../../lib/current-screen.native';
import { PageBack } from '../page-transition/page-transition.native';
import type {
	PageTitle,
	PhoneTopBarActionProps,
	PhoneTopBarActionsProps,
	PhoneTopBarBackProps,
	PhoneTopBarMenuProps,
	PhoneTopBarNativeOnlyProps,
	PhoneTopBarProps,
	PhoneTopBarTitleProps,
} from './phone-top-bar.contract';
import { PhoneTopBarSkeleton } from './phone-top-bar.skeleton.native';
import { PageTitleContext, shownPageTitle } from './phone-top-bar.title';
import {
	phoneTopBarNative,
	phoneTopBarNativeActions,
	phoneTopBarNativeButton,
	phoneTopBarNativeTitle,
} from './phone-top-bar.variants';

export * from './phone-top-bar.contract';
export { HEADER_BORDER_THRESHOLD, isScrolledPast } from './phone-top-bar.scrolled';
export * from './phone-top-bar.title';

/**
 * Native only: there is no window scroll to watch, the screen's ScrollView owns it. The app passes
 * `scrolled={isScrolledPast(y, HEADER_BORDER_THRESHOLD)}` from its `onScroll`; the bar draws its border then.
 */
export type PhoneTopBarNativeProps = PhoneTopBarProps & PhoneTopBarNativeOnlyProps;

// How many back arrows are mounted in this bar: the menu button gives them its place (the web's `:has([data-page-back])`).
const BackCount = createContext<{ count: number; add: () => () => void }>({ count: 0, add: () => () => undefined });

const hidden = { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' } as const;

/** Tabler's `align-left`, drawn: three 2 px lines (16, 10, 14 of 24) in the foreground colour. */
const MenuIcon = () => (
	<View {...hidden} className="size-6 justify-center gap-1 px-1">
		<View className="h-0.5 w-4 rounded-full bg-foreground" />
		<View className="h-0.5 w-2.5 rounded-full bg-foreground" />
		<View className="h-0.5 w-3.5 rounded-full bg-foreground" />
	</View>
);

/**
 * The phone top bar: under the status bar (its inset from the app's SafeAreaProvider, 0 without one), the leading
 * button (the menu, or the screen's back arrow in its place), the title, then the right-hand controls. 65 px below the
 * inset, the screen background, a hairline once the screen has scrolled.
 */
const PhoneTopBarRoot = ({ className, children, scrolled = false }: PhoneTopBarNativeProps) => {
	const [count, setCount] = useState(0);
	const add = useCallback(() => {
		setCount((n) => n + 1);
		return () => setCount((n) => n - 1);
	}, []);
	const backs = useMemo(() => ({ count, add }), [count, add]);
	return (
		<BackCount value={backs}>
			<View className={cn(phoneTopBarNative({ scrolled }), className)}>{children}</View>
		</BackCount>
	);
};

/** `PhoneTopBar.Menu`: the navigation toggle; gone while the screen's back arrow is mounted (the arrow takes its place). */
const Menu = ({ label, onPress, expanded, children }: PhoneTopBarMenuProps) => {
	const { count } = useContext(BackCount);
	if (count > 0) {
		return null;
	}
	return (
		<Pressable
			accessibilityRole="button"
			accessibilityLabel={label}
			accessibilityState={expanded === undefined ? undefined : { expanded }}
			onPress={onPress}
			className={phoneTopBarNativeButton}
		>
			{children ?? <MenuIcon />}
		</Pressable>
	);
};

/**
 * `PhoneTopBar.Back`: the screen's back arrow, in the leading slot. Render it on every screen that has a parent (the
 * owner's rule: the arrow is the way back, never only a system gesture). Guarded like `PageBack` (it is one), and the
 * Android back button calls the same `onBack`.
 */
const Back = ({ label, onBack, children }: PhoneTopBarBackProps) => {
	const { add } = useContext(BackCount);
	// Before paint: the menu button never shows for a frame on a screen that has an arrow.
	useLayoutEffect(add, [add]);
	return (
		<PageBack label={label} onBack={onBack} className={cn(phoneTopBarNativeButton, 'rounded-lg')}>
			{children}
		</PageBack>
	);
};

/**
 * `PhoneTopBar.Title`: the screen's own title once it published it, the fallback until then; one line, an ellipsis.
 * `pageName` is the web's title from md: native has no md, so it is not drawn.
 */
const Title = ({ path, fallback }: PhoneTopBarTitleProps) => {
	const { published } = useContext(PageTitleContext);
	return (
		<Text accessibilityRole="header" numberOfLines={1} className={phoneTopBarNativeTitle}>
			{shownPageTitle(published, path, fallback)}
		</Text>
	);
};

// The slot pages fill with `PhoneTopBar.Action`: the bar's actions draw them, in mount order, before the app's own. One
// bar per app (the web's one bar per document).
let actions: { id: string; node: ReactNode }[] = [];
const actionListeners = new Set<() => void>();
const setActions = (next: typeof actions) => {
	actions = next;
	for (const listen of actionListeners) {
		listen();
	}
};
const subscribeActions = (listen: () => void) => {
	actionListeners.add(listen);
	return () => void actionListeners.delete(listen);
};

/** `PhoneTopBar.Actions`: the pages' own controls (`PhoneTopBar.Action`), then the app's right-hand controls. */
const Actions = ({ children }: PhoneTopBarActionsProps) => {
	const slot = useSyncExternalStore(
		subscribeActions,
		() => actions,
		() => actions,
	);
	return (
		<View className={phoneTopBarNativeActions}>
			{slot.map(({ id, node }) => (
				<Fragment key={id}>{node}</Fragment>
			))}
			{children}
		</View>
	);
};

const removeAction = (id: string) => {
	if (actions.some((action) => action.id === id)) {
		setActions(actions.filter((action) => action.id !== id));
	}
};

/**
 * `PhoneTopBar.Action`: a page's own control in the bar, drawn by `PhoneTopBar.Actions` while its screen is the current
 * one (`useIsCurrentScreen`): inside a `PageStack` the leaving screen's and the hidden earlier screens' controls leave
 * the bar in the same commit the new screen's enter it, before paint, so the bar never shows two screens' actions.
 */
const Action = ({ children }: PhoneTopBarActionProps) => {
	const id = useId();
	const current = useIsCurrentScreen();
	useLayoutEffect(() => {
		if (!current) {
			removeAction(id);
			return;
		}
		// Updated in place: a page re-rendering its control keeps its position in the slot.
		setActions(
			actions.some((action) => action.id === id)
				? actions.map((action) => (action.id === id ? { id, node: children } : action))
				: [...actions, { id, node: children }],
		);
	}, [id, children, current]);
	useLayoutEffect(() => () => removeAction(id), [id]);
	return null;
};

/** The page-title slot's provider: wrap the shell (the bar and the screens) in it. */
export const PageTitleProvider = ({ children }: { children: ReactNode }) => {
	const [published, setPublished] = useState<PageTitle | undefined>(undefined);
	const value = useMemo(() => ({ published, publish: setPublished }), [published]);
	return <PageTitleContext value={value}>{children}</PageTitleContext>;
};

export const PhoneTopBar = Object.assign(PhoneTopBarRoot, {
	Menu,
	Back,
	Title,
	Actions,
	Action,
	Skeleton: PhoneTopBarSkeleton,
});
