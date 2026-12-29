/* oxlint-disable react-doctor/no-multi-component-file -- compound component: its parts live beside the root (docs/rules/composition.md) */
import {
	Children,
	createContext,
	isValidElement,
	useContext,
	useEffect,
	useRef,
	useState,
	type ReactNode,
} from 'react';
import { AccessibilityInfo, Platform, Pressable, ScrollView, Text, View } from 'react-native';

import { cn } from '../../lib/cn';
import type {
	EmptyStateActionsSharedProps,
	EmptyStatePictogramProps,
	EmptyStateSharedProps,
	EmptyStateSize,
	EmptyStateTextSharedProps,
	ErrorStateActionsSharedProps,
	ErrorStateDescriptionSharedProps,
	ErrorStateDetailsProps,
	ErrorStatePictogramProps,
	ErrorStateSharedProps,
	ErrorStateTitleProps,
	StateIcon,
	StateNativeOnlyProps,
	StateTitleNativeOnlyProps,
	StateTone,
} from './app-state.contract';
import { AlertTriangleIcon, LockIcon, ServerOffIcon, WifiOffIcon, ZoomQuestionIcon } from './app-state.icons.native';
import {
	emptyState,
	emptyStateFixed,
	emptyStateNative,
	emptyStateNativeParts,
	emptyStateParts,
	errorState,
	errorStateNative,
	stateToneGlyphNative,
	stateTones,
} from './app-state.variants';

// The contract's web props are `div`s and `p`s; native takes the platform-free ones, plus its own.
export type ErrorStateNativeProps = ErrorStateSharedProps & StateNativeOnlyProps;
export type ErrorStatePartNativeProps = ErrorStateDescriptionSharedProps;
export type EmptyStateNativeProps = EmptyStateSharedProps & StateNativeOnlyProps;
export type EmptyStatePartNativeProps = EmptyStateTextSharedProps;
/** `header` (default) announces the title as a heading, the web's `h1` / `h2`; `text` is the web's `render={<div />}`. */
export type StateTitleNativeProps = ErrorStateTitleProps & StateTitleNativeOnlyProps;

const EmptyStateSizeContext = createContext<EmptyStateSize>('default');
const useEmptyStateSize = () => useContext(EmptyStateSizeContext);

// What the error block says when it appears: its title and its sentence, written by the parts (their effects run before
// the block's), read once by the block on mount.
type Spoken = { title?: string; description?: string };
const SpokenContext = createContext<((part: keyof Spoken, text: string) => void) | null>(null);
// The plain text of a part: its strings and numbers (`Children.toArray` drops null and booleans), not its elements.
const textOf = (children: ReactNode) =>
	Children.toArray(children)
		.filter((child) => !isValidElement(child))
		.join('');
const useSpoken = (part: keyof Spoken, children: ReactNode) => {
	const say = useContext(SpokenContext);
	const text = textOf(children);
	useEffect(() => {
		say?.(part, text);
	}, [say, part, text]);
};

/**
 * `role="alert"` (default): announced once when it appears, like the web's `role=alert`. iOS has no live region, so
 * VoiceOver gets the title and the sentence through `announceForAccessibility` on mount; Android gets an assertive live
 * region (TalkBack reads it) and no extra announcement, so it is never read twice. `role="status"` (offline): a polite
 * live region on Android, nothing announced on mount (it fixes itself), the web's `role=status`.
 */
const ErrorStateRoot = ({ role = 'alert', className, children, testID }: ErrorStateNativeProps) => {
	const spoken = useRef<Spoken>({});
	const announced = useRef(false);
	const [say] = useState(() => (part: keyof Spoken, text: string) => {
		spoken.current[part] = text;
	});
	useEffect(() => {
		if (role === 'alert' && Platform.OS === 'ios' && !announced.current) {
			announced.current = true;
			const text = [spoken.current.title, spoken.current.description].filter(Boolean).join('. ');
			if (text) {
				AccessibilityInfo.announceForAccessibility(text);
			}
		}
	}, [role]);
	return (
		<SpokenContext value={say}>
			<View testID={testID} className={cn(errorStateNative.root, className)}>
				<View
					accessibilityRole={role === 'alert' ? 'alert' : undefined}
					accessibilityLiveRegion={role === 'alert' ? 'assertive' : 'polite'}
					className={errorStateNative.block}
				>
					{children}
				</View>
			</View>
		</SpokenContext>
	);
};

const hidden = { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' } as const;

/** The decorative pictogram: the glyph on a tinted tile, inside two fading rings of the same tint. Hidden from the reader. */
const ErrorStatePictogram = ({ icon: IconComponent, tone = 'info', className }: ErrorStatePictogramProps) => {
	const { halo, tile } = stateTones[tone];
	return (
		<View {...hidden} className={cn(errorStateNative.pictogram, className)}>
			<View className={cn(errorState.ring, halo)} />
			<View className={cn(errorState.innerRing, halo)} />
			<View className={cn(errorStateNative.tile, tile)}>
				<IconComponent className={cn(errorState.glyph, stateToneGlyphNative[tone])} stroke={1.75} />
			</View>
		</View>
	);
};

const ErrorStateTitle = ({ className, children, accessibilityRole = 'header' }: StateTitleNativeProps) => {
	useSpoken('title', children);
	return (
		<Text accessibilityRole={accessibilityRole} className={cn(errorStateNative.title, className)}>
			{children}
		</Text>
	);
};

const ErrorStateDescription = ({ className, children }: ErrorStatePartNativeProps) => {
	useSpoken('description', children);
	return <Text className={cn(errorStateNative.description, className)}>{children}</Text>;
};

/** The actions, stacked full width (the phone's layout; the web goes side by side from `sm`). */
const ErrorStateActions = ({ className, children }: ErrorStateActionsSharedProps) => (
	<View className={cn(errorStateNative.actions, className)}>{children}</View>
);

/** The web's `<details>`: a 44 px row that folds the raw error, announced with its expanded state. */
const ErrorStateDetails = ({ label, children, className }: ErrorStateDetailsProps) => {
	const [open, setOpen] = useState(false);
	return (
		<View className={cn(errorStateNative.details, className)}>
			<Pressable
				accessibilityRole="button"
				accessibilityState={{ expanded: open }}
				onPress={() => setOpen((was) => !was)}
				className={errorStateNative.summary}
			>
				<Text className={errorStateNative.summaryText}>{label}</Text>
				<View {...hidden} className={cn(errorStateNative.chevron, open && 'rotate-180')}>
					<View className={errorStateNative.chevronGlyph} />
				</View>
			</Pressable>
			{open && (
				<ScrollView className={errorStateNative.pre}>
					<Text selectable className={errorStateNative.preText}>
						{children}
					</Text>
				</ScrollView>
			)}
		</View>
	);
};

const EmptyStateRoot = ({ size = 'default', className, children, testID }: EmptyStateNativeProps) => (
	<EmptyStateSizeContext value={size}>
		<View testID={testID} className={cn(emptyState({ size }), className)}>
			{children}
		</View>
	</EmptyStateSizeContext>
);

const EmptyStatePictogram = ({ icon: IconComponent, className }: EmptyStatePictogramProps) => {
	const size = useEmptyStateSize();
	return (
		<View {...hidden} className={cn(emptyStateNative.pictogram, emptyStateParts.pictogram[size])}>
			<View className={emptyStateFixed.ring} />
			<View className={cn(emptyStateFixed.innerRing, emptyStateParts.innerRing[size])} />
			<View className={cn(emptyStateNative.tile, emptyStateParts.tile[size])}>
				<IconComponent
					className={cn(emptyStateFixed.glyph, emptyStateParts.glyph[size], className ?? emptyStateFixed.glyphTint)}
					stroke={1.5}
				/>
			</View>
		</View>
	);
};

const EmptyStateTitle = ({ className, children, accessibilityRole = 'header' }: StateTitleNativeProps) => {
	const size = useEmptyStateSize();
	return (
		<Text
			accessibilityRole={accessibilityRole}
			className={cn(emptyStateNative.title, emptyStateNativeParts.title[size], className)}
		>
			{children}
		</Text>
	);
};

const EmptyStateText = ({ className, children }: EmptyStatePartNativeProps) => {
	const size = useEmptyStateSize();
	return <Text className={cn(emptyStateNative.text, emptyStateNativeParts.text[size], className)}>{children}</Text>;
};

const EmptyStateActions = ({ className, children }: EmptyStateActionsSharedProps) => (
	<View className={cn(emptyStateFixed.actions, emptyStateNative.actions, className)}>{children}</View>
);

/**
 * The error, not-found or offline screen: pictogram, title, one sentence, actions and, when the caller composes it, the
 * raw error folded under its own label. Text, icon, tone and actions are the caller's: no i18n, no router, no fetch.
 * Fills its screen (`flex-1`) and centres the block.
 */
export const ErrorState = Object.assign(ErrorStateRoot, {
	Pictogram: ErrorStatePictogram,
	Title: ErrorStateTitle,
	Description: ErrorStateDescription,
	Actions: ErrorStateActions,
	Details: ErrorStateDetails,
});

// Each ready-made screen pairs a pictogram and a tone; `testID` carries the web's `data-kind` (the captures' hook).
const page = (kind: string, icon: StateIcon, tone: StateTone, role: ErrorStateSharedProps['role'] = 'alert') => {
	const Page = ({ children, className }: Omit<ErrorStateNativeProps, 'role' | 'testID'>) => (
		<ErrorState role={role} testID={kind} className={className}>
			<ErrorState.Pictogram icon={icon} tone={tone} />
			{children}
		</ErrorState>
	);
	return Object.assign(Page, {
		Title: ErrorState.Title,
		Description: ErrorState.Description,
		Actions: ErrorState.Actions,
		Details: ErrorState.Details,
	});
};

/** Nothing at this address (404): compose it with the way back, not « Try again ». */
export const NotFoundState = page('not_found', ZoomQuestionIcon, 'neutral');
/** Signed in, not allowed (403): offer the way back, nothing to retry. */
export const ForbiddenState = page('forbidden', LockIcon, 'warning');
/** A known server failure (500): its sentence, retry and back, the raw error under `Details`. */
export const ServerErrorState = page('server', ServerOffIcon, 'danger');
/** A load that failed for no known reason: retry and back, the raw error under `Details`. */
export const LoadErrorState = page('unknown', AlertTriangleIcon, 'danger');
/** No network: a polite status (it fixes itself), the caller reloads when it is back. */
export const OfflineState = page('offline', WifiOffIcon, 'info', 'status');

/**
 * The empty state: two faint rings around a tilted tile, a title, a line of text and the actions. `size="compact"` is
 * the sober in-card variant (96 px rings, a 16 px title).
 */
export const EmptyState = Object.assign(EmptyStateRoot, {
	Pictogram: EmptyStatePictogram,
	Title: EmptyStateTitle,
	Text: EmptyStateText,
	Actions: EmptyStateActions,
});

export type {
	EmptyStateActionsProps,
	EmptyStatePictogramProps,
	EmptyStateProps,
	EmptyStateSize,
	EmptyStateTextProps,
	ErrorStateActionsProps,
	ErrorStateDescriptionProps,
	ErrorStateDetailsProps,
	ErrorStatePictogramProps,
	ErrorStateProps,
	StateIcon,
	StateTone,
} from './app-state.contract';
