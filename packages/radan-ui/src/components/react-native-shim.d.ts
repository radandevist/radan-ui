// ponytail: a typed stand-in so the root typecheck needs no React Native toolchain. It lists the props the native
// files use; add a name here when a component needs one (shared file: keep edits to one line per prop). The real
// check of the native files runs against React Native's own types in apps/expo-consumer (`tsc -p tsconfig.src.json`).
declare module 'react-native' {
	import type { Component, ComponentType, ReactNode } from 'react';

	type Base = { children?: ReactNode; className?: string; testID?: string };
	type A11y = {
		accessible?: boolean;
		accessibilityLiveRegion?: 'none' | 'polite' | 'assertive';
		accessibilityLabel?: string;
		accessibilityRole?:
			| 'button'
			| 'text'
			| 'header'
			| 'link'
			| 'image'
			| 'none'
			| 'adjustable'
			| 'tab'
			| 'tablist'
			| 'menu'
			| 'menuitem'
			| 'checkbox'
			| 'radio'
			| 'radiogroup'
			| 'alert';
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
		role?: 'group' | 'note' | 'list' | 'listitem' | 'none';
		accessibilityViewIsModal?: boolean;
		onAccessibilityEscape?: () => void;
	};
	export const View: ComponentType<
		Base &
			A11y & {
				pointerEvents?: 'auto' | 'none' | 'box-none' | 'box-only';
				onLayout?: (event: LayoutEvent) => void;
				style?: {
					left?: `${number}%` | number;
					top?: number;
					width?: `${number}%` | number;
					flexGrow?: number;
					transform?: { rotate: string }[];
					overflow?: 'visible' | 'hidden' | 'scroll';
				};
				onResponderGrant?: () => boolean;
				onTouchStart?: (event: { nativeEvent: { locationX: number; pageX: number; pageY: number } }) => void;
				onTouchEnd?: (event: { nativeEvent: { locationX: number; pageX: number; pageY: number } }) => void;
				onTouchCancel?: () => void;
			}
	>;
	export const Text: ComponentType<
		Base & A11y & { numberOfLines?: number; selectable?: boolean; style?: { fontVariant?: 'tabular-nums'[] } }
	>;
	export const Pressable: ComponentType<
		Base &
			A11y & {
				disabled?: boolean;
				onPress?: () => void;
				onPressIn?: () => void;
				onPressOut?: () => void;
				hitSlop?: { top?: number; bottom?: number; left?: number; right?: number };
				onLayout?: (event: LayoutEvent) => void;
			}
	>;
	type LayoutEvent = { nativeEvent: { layout: { x: number; y: number; width: number; height: number } } };
	export const Modal: ComponentType<
		Base & {
			visible?: boolean;
			transparent?: boolean;
			onRequestClose?: () => void;
			animationType?: 'none' | 'slide' | 'fade';
			statusBarTranslucent?: boolean;
			navigationBarTranslucent?: boolean;
		}
	>;
	export class ScrollView extends Component<
		Base &
			A11y & {
				horizontal?: boolean;
				contentContainerClassName?: string;
				showsHorizontalScrollIndicator?: boolean;
				scrollEventThrottle?: number;
				onScroll?: (event: { nativeEvent: { contentOffset: { x: number; y: number } } }) => void;
				onLayout?: (event: LayoutEvent) => void;
				ref?: unknown;
			}
	> {
		scrollTo(options: { x?: number; y?: number; animated?: boolean }): void;
	}
	type AnimatedNode = { readonly animated: true };
	export namespace Animated {
		class Value {
			constructor(value: number);
			setValue(value: number): void;
			interpolate(config: {
				inputRange: number[];
				outputRange: string[] | number[];
				extrapolate?: 'extend' | 'clamp' | 'identity';
			}): AnimatedNode;
		}
		type Animatable = Value | AnimatedNode | number;
		const View: ComponentType<
			Base &
				A11y & {
					pointerEvents?: 'auto' | 'none' | 'box-none' | 'box-only';
					onLayout?: (event: LayoutEvent) => void;
					style?: {
						transform?: (
							| { rotate: AnimatedNode }
							| { translateY: Animatable }
							| { translateX: Animatable }
							| { scale: Animatable }
						)[];
						transformOrigin?: string;
						opacity?: Animatable;
						maxHeight?: number | `${number}%`;
						height?: number;
						position?: 'relative' | 'absolute';
						left?: number;
						right?: number;
						top?: number;
						bottom?: number;
						zIndex?: number;
					};
				}
		>;
		type CompositeAnimation = {
			start: (callback?: (result: { finished: boolean }) => void) => void;
			stop: () => void;
		};
		function timing(
			value: Value,
			config: {
				toValue: number;
				duration: number;
				easing?: (t: number) => number;
				delay?: number;
				useNativeDriver: boolean;
			},
		): CompositeAnimation;
		function parallel(animations: CompositeAnimation[]): CompositeAnimation;
		function add(a: Animatable, b: Animatable): AnimatedNode;
	}
	export const Easing: { bezier: (x1: number, y1: number, x2: number, y2: number) => (t: number) => number };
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
				style?: {
					fontVariant?: 'tabular-nums'[];
					includeFontPadding?: boolean;
					textAlignVertical?: 'auto' | 'top' | 'bottom' | 'center';
				};
				ref?: unknown;
			}
	>;
	export const Platform: { OS: 'ios' | 'android' | 'web'; isDisableAnimations?: boolean };
	type Padding = number | string;
	type PaddingKey =
		| 'padding'
		| 'paddingHorizontal'
		| 'paddingVertical'
		| 'paddingInline'
		| 'paddingInlineStart'
		| 'paddingInlineEnd'
		| 'paddingBlock'
		| 'paddingBlockStart'
		| 'paddingBlockEnd'
		| 'paddingStart'
		| 'paddingEnd'
		| 'paddingTop'
		| 'paddingRight'
		| 'paddingBottom'
		| 'paddingLeft';
	export const StyleSheet: {
		flatten: <S extends object>(
			style: S | readonly S[] | null | undefined,
		) => (S & { [K in PaddingKey]?: Padding }) | undefined;
	};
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
	export const BackHandler: {
		addEventListener: (event: 'hardwareBackPress', handler: () => boolean | null | undefined) => { remove: () => void };
	};
	export const Keyboard: { dismiss: () => void };
	export const Dimensions: { get: (dim: 'window' | 'screen') => { width: number; height: number } };
	export const ActivityIndicator: ComponentType<Base & { size?: 'small' | 'large'; color?: string }>;
}

// The one react-native-css hook a native file reads: a theme variable's value at this point of the tree.
declare module 'react-native-css/native' {
	export const useNativeVariable: (name: string) => string | number | undefined;
	/** Wraps a component so its `className` resolves into `style` (and the mapped props), as react-native-css' own components. */
	export const styled: <P extends object>(
		component: import('react').ComponentType<P>,
		mapping: { className: { target: 'style'; nativeStyleMapping?: Record<string, true | string> } },
	) => import('react').ComponentType<P>;
}

// ponytail: every rn-primitives package is `any` at the root (it needs React Native's types); the fixture checks them for real.
declare module '@rn-primitives/*';
