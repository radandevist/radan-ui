import { Children, cloneElement, createContext, isValidElement, use, type ReactNode } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { useNativeVariable } from 'react-native-css/native';

import { cn } from '../../lib/cn';
import { useReducedMotion } from '../../lib/reduced-motion.native';
import type { ToastPartProps, ToastProps, ToastType } from './toast.contract';
import {
	toastIconVariants,
	toastNativeAction,
	toastNativeActionText,
	toastNativeContent,
	toastNativeDescription,
	toastNativeInk,
	toastNativeLabel,
	toastNativeMark,
	toastNativeNoIcon,
	toastNativeTile,
	toastNativeTime,
	toastNativeTitle,
	toastNativeWithAction,
	toastSurface,
} from './toast.variants';

/** The action chip's props on native (the web takes the `button` element's). */
export type ToastActionNativeProps = {
	onPress?: () => void;
	/** The accessible name when the label alone is not enough. */
	accessibilityLabel?: string;
	className?: string;
	children?: ReactNode;
};

// The glyphs are drawn (no svg on native), each in its tone and in the web's (Tabler's) shape: a ring with a check
// (success), a ring with « i » (info), a triangle with « ! » (warning), an octagon with « ! » (error), the platform
// spinner (loading; a still ring under reduced motion). The shape differs per type, so the tone is never told by colour
// alone; the label says it too.
const Mark = ({ type, children }: { type: ToastType; children: string }) => (
	<Text className={cn('text-[12px] leading-[14px] font-bold', toastNativeMark[type])}>{children}</Text>
);

// The spinner's colour as a prop: ActivityIndicator takes `color`, read here from the theme's muted foreground.
const Spinner = () => {
	const color = useNativeVariable('--radan-ui-muted-foreground');
	return <ActivityIndicator size="small" color={color == null ? undefined : String(color)} />;
};

/**
 * A regular polygon's outline in the 20 px glyph box, flat side down: one 2 px bar per side, centred on the side and
 * turned along it, 1 px longer so the corners close, and a 2 px round dot on each corner to smooth the bars' notched
 * ends. ponytail: an svg when the library takes react-native-svg.
 */
const Outline = ({ sides, radius, cy, ink }: { sides: number; radius: number; cy: number; ink: string }) => {
	const length = 2 * radius * Math.sin(Math.PI / sides) + 1;
	const apothem = radius * Math.cos(Math.PI / sides);
	return Array.from({ length: sides }, (_, k) => {
		const angle = Math.PI / 2 + (2 * Math.PI * k) / sides;
		const corner = angle + Math.PI / sides;
		return [
			<View
				key={`side-${k}`}
				className={cn('absolute h-0 border-t-2', ink)}
				style={{
					left: 10 + apothem * Math.cos(angle) - length / 2,
					top: cy + apothem * Math.sin(angle) - 1,
					width: length,
					transform: [{ rotate: `${(angle * 180) / Math.PI - 90}deg` }],
				}}
			/>,
			<View
				key={`corner-${k}`}
				className={cn('absolute size-[2px] rounded-full border', ink)}
				style={{ left: 10 + radius * Math.cos(corner) - 1, top: cy + radius * Math.sin(corner) - 1 }}
			/>,
		];
	});
};

const Glyph = ({ type }: { type: Exclude<ToastType, 'default'> }) => {
	const still = useReducedMotion();
	const ink = toastNativeInk[type];
	switch (type) {
		case 'success':
			return (
				<View className={cn('size-5 items-center justify-center rounded-full border-2', ink)}>
					<View className={cn('mb-[2px] h-[8px] w-[4.5px] rotate-45 border-r-2 border-b-2', ink)} />
				</View>
			);
		case 'info':
			return (
				<View className={cn('size-5 items-center justify-center rounded-full border-2', ink)}>
					<Mark type={type}>i</Mark>
				</View>
			);
		case 'warning':
			// Tabler's triangle scaled to the box: apex at 2.5 px, base stroke 16.5–18.5 px (centre 12.5, radius 10). The
			// « ! » is drawn (a glyph's dot sits wherever the font puts it): a 2 px stem from 7.5 to 11 px and a 2 px dot
			// from 12.5 to 14.5 px, 2 px clear of the base stroke.
			return (
				<View className="size-5">
					<Outline sides={3} radius={10} cy={12.5} ink={ink} />
					<View className={cn('absolute top-[7.5px] left-[9px] h-[3.5px] w-0 rounded-full border-l-2', ink)} />
					<View className={cn('absolute top-[12.5px] left-[9px] size-[2px] rounded-full border', ink)} />
				</View>
			);
		case 'error':
			return (
				<View className="size-5 items-center justify-center">
					<Outline sides={8} radius={9} cy={10} ink={ink} />
					<Mark type={type}>!</Mark>
				</View>
			);
		case 'loading':
			if (still) {
				return <View className={cn('size-5 rounded-full border-2 border-t-transparent', ink)} />;
			}
			return <Spinner />;
	}
};

/** The 40 px icon tile of a type, tinted at 15 %: what the `Toaster` and `Toast.Icon` both render. */
export const ToastTile = ({
	type,
	children,
	className,
}: {
	type: ToastType;
	children?: ReactNode;
	className?: string;
}) => (
	<View
		accessibilityElementsHidden
		importantForAccessibility="no-hide-descendants"
		className={cn(toastIconVariants({ type }), toastNativeTile[type], className)}
	>
		{children ?? (type === 'default' ? null : <Glyph type={type} />)}
	</View>
);

const TypeContext = createContext<ToastType>('default');
// `alert` interrupts, `status` waits for a pause (the web's role="alert" / role="status").
const liveRegion = { alert: 'assertive', status: 'polite' } as const;
// Whether the card has a tile: a plain card's text column takes the tile's room (the web's `:has([data-toast-icon])`).
const IconlessContext = createContext(false);

/**
 * The card surface. `role="alert"` makes it an assertive live region on Android and an alert on iOS, `status` a polite
 * one; none by default (the `Toaster` announces its toasts itself).
 */
export const ToastRoot = ({ type = 'default', role, className, children }: ToastProps) => {
	const parts = Children.toArray(children);
	const has = (part: typeof ToastIcon | typeof ToastAction) =>
		parts.some((child) => isValidElement(child) && child.type === part);
	return (
		<TypeContext value={type}>
			<IconlessContext value={!has(ToastIcon)}>
				<View
					accessibilityRole={role === 'alert' ? 'alert' : undefined}
					accessibilityLiveRegion={role && liveRegion[role]}
					className={cn(toastSurface, 'flex-row', has(ToastAction) && toastNativeWithAction, className)}
				>
					{children}
				</View>
			</IconlessContext>
		</TypeContext>
	);
};

/** The tile; without children it shows the glyph of the toast's `type`, with children your own icon (sized 20 px). */
export const ToastIcon = ({ className, children }: ToastPartProps) => {
	const type = use(TypeContext);
	return (
		<ToastTile type={type} className={className}>
			{isValidElement<{ className?: string }>(children)
				? cloneElement(children, { className: cn('size-5', toastNativeMark[type], children.props.className) })
				: children}
		</ToastTile>
	);
};
export const ToastContent = ({ className, children }: ToastPartProps) => (
	<View className={cn(toastNativeContent, use(IconlessContext) && toastNativeNoIcon, className)}>{children}</View>
);
export const ToastLabel = ({ className, children }: ToastPartProps) => (
	<Text numberOfLines={1} className={cn(toastNativeLabel, className)}>
		{children}
	</Text>
);
export const ToastTitle = ({ className, children }: ToastPartProps) => (
	<Text className={cn(toastNativeTitle, className)}>{children}</Text>
);
export const ToastDescription = ({ className, children }: ToastPartProps) => (
	<Text className={cn(toastNativeDescription, className)}>{children}</Text>
);
export const ToastTime = ({ className, children }: ToastPartProps) => (
	<Text className={cn(toastNativeTime, className)}>{children}</Text>
);
export const ToastAction = ({ onPress, accessibilityLabel, className, children }: ToastActionNativeProps) => (
	<Pressable
		accessibilityRole="button"
		accessibilityLabel={accessibilityLabel}
		onPress={onPress}
		className={cn(toastNativeAction, className)}
	>
		<Text className={toastNativeActionText}>{children}</Text>
	</Pressable>
);
