// ponytail: a typed stand-in so the root typecheck needs no React Native toolchain. It lists the props the native
// files use; add a name here when a component needs one (shared file: keep edits to one line per prop). The real
// check of the native files runs against React Native's own types in apps/expo-consumer (`tsc -p tsconfig.src.json`).
declare module 'react-native' {
	import type { ComponentType, ReactNode } from 'react';

	type Base = { children?: ReactNode; className?: string; testID?: string };
	type A11y = {
		accessible?: boolean;
		accessibilityLiveRegion?: 'none' | 'polite' | 'assertive';
		accessibilityLabel?: string;
		accessibilityRole?: 'button' | 'text' | 'header' | 'link' | 'image' | 'none' | 'adjustable' | 'tab' | 'tablist';
		accessibilityState?: {
			disabled?: boolean;
			busy?: boolean;
			selected?: boolean;
			checked?: boolean;
			expanded?: boolean;
		};
		accessibilityElementsHidden?: boolean;
		importantForAccessibility?: 'auto' | 'yes' | 'no' | 'no-hide-descendants';
		accessibilityValue?: { text?: string; min?: number; max?: number; now?: number };
		accessibilityLabelledBy?: string;
		accessibilityHint?: string;
		accessibilityActions?: { name: string; label?: string }[];
		onAccessibilityAction?: (event: { nativeEvent: { actionName: string } }) => void;
		nativeID?: string;
		role?: 'group';
	};
	export const View: ComponentType<Base & A11y & { pointerEvents?: 'auto' | 'none' | 'box-none' | 'box-only' }>;
	export const Text: ComponentType<
		Base & A11y & { numberOfLines?: number; style?: { fontVariant?: 'tabular-nums'[] } }
	>;
	export const Pressable: ComponentType<
		Base &
			A11y & {
				disabled?: boolean;
				onPress?: () => void;
				hitSlop?: { top?: number; bottom?: number; left?: number; right?: number };
			}
	>;
	export const Modal: ComponentType<Base & { visible?: boolean; transparent?: boolean; onRequestClose?: () => void }>;
	export const ScrollView: ComponentType<
		Base & A11y & { horizontal?: boolean; contentContainerClassName?: string; showsHorizontalScrollIndicator?: boolean }
	>;
	export const TextInput: ComponentType<
		Base &
			A11y & {
				value?: string;
				placeholder?: string;
				editable?: boolean;
				secureTextEntry?: boolean;
				multiline?: boolean;
				onChangeText?: (text: string) => void;
				inputMode?: 'none' | 'text' | 'tel' | 'url' | 'email' | 'numeric' | 'decimal' | 'search';
				onFocus?: () => void;
				onBlur?: () => void;
				style?: { fontVariant?: 'tabular-nums'[] };
				ref?: unknown;
			}
	>;
	export const Platform: { OS: 'ios' | 'android' | 'web' };
	export const AccessibilityInfo: {
		announceForAccessibility: (announcement: string) => void;
		isReduceMotionEnabled: () => Promise<boolean>;
		addEventListener: (event: 'reduceMotionChanged', handler: (enabled: boolean) => void) => { remove: () => void };
	};
	type LayoutAnimationConfig = { duration: number };
	export const LayoutAnimation: {
		configureNext: (config: LayoutAnimationConfig, onAnimationDidEnd?: () => void) => void;
		create: (duration: number, type?: 'easeInEaseOut', property?: 'opacity') => LayoutAnimationConfig;
	};
	export const ActivityIndicator: ComponentType<Base & { size?: 'small' | 'large'; color?: string }>;
}

// ponytail: every rn-primitives package is `any` at the root (it needs React Native's types); the fixture checks them for real.
declare module '@rn-primitives/*';
