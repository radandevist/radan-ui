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
		accessibilityRole?: 'button' | 'text' | 'header' | 'link' | 'image' | 'none';
		accessibilityState?: { disabled?: boolean; busy?: boolean; selected?: boolean; checked?: boolean };
		accessibilityElementsHidden?: boolean;
		importantForAccessibility?: 'auto' | 'yes' | 'no' | 'no-hide-descendants';
		accessibilityValue?: { text?: string; min?: number; max?: number; now?: number };
		accessibilityLabelledBy?: string;
		accessibilityHint?: string;
		nativeID?: string;
		role?: 'note' | 'list' | 'listitem' | 'none';
	};
	export const View: ComponentType<Base & A11y & { style?: { flexGrow?: number } }>;
	export const Text: ComponentType<
		Base & A11y & { numberOfLines?: number; style?: { fontVariant?: 'tabular-nums'[] } }
	>;
	export const Pressable: ComponentType<Base & A11y & { disabled?: boolean; onPress?: () => void }>;
	export const Modal: ComponentType<Base & { visible?: boolean; transparent?: boolean; onRequestClose?: () => void }>;
	export const ScrollView: ComponentType<Base & { horizontal?: boolean; contentContainerClassName?: string }>;
	export const TextInput: ComponentType<
		Base &
			A11y & {
				value?: string;
				placeholder?: string;
				editable?: boolean;
				secureTextEntry?: boolean;
				multiline?: boolean;
				onChangeText?: (text: string) => void;
				defaultValue?: string;
				inputMode?: 'none' | 'text' | 'tel' | 'url' | 'email' | 'numeric' | 'decimal' | 'search';
				autoComplete?: string;
				autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
				autoCorrect?: boolean;
				enterKeyHint?: 'enter' | 'done' | 'next' | 'previous' | 'search' | 'send';
				onFocus?: () => void;
				onBlur?: () => void;
			}
	>;
	export const Platform: { OS: 'ios' | 'android' | 'web' };
	export const AccessibilityInfo: {
		announceForAccessibility: (announcement: string) => void;
		isReduceMotionEnabled: () => Promise<boolean>;
		addEventListener: (event: 'reduceMotionChanged', handler: (enabled: boolean) => void) => { remove: () => void };
	};
	export const ActivityIndicator: ComponentType<Base & { size?: 'small' | 'large'; color?: string }>;
}

// ponytail: every rn-primitives package is `any` at the root (it needs React Native's types); the fixture checks them for real.
declare module '@rn-primitives/*';
