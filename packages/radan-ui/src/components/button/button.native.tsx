import { Children, Fragment, isValidElement, type ReactNode } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { cn } from '../../lib/cn';
import type { ButtonProps, ButtonSize } from './button.contract';
import { ButtonSkeleton } from './button.skeleton.native';
import { buttonTextVariants, buttonVariants } from './button.variants';

/** Elements render as they are; each run of consecutive text children (`Save {count}`) shares one label Text. */
const labelRuns = (children: ReactNode, labelClass: string, spinner?: ReactNode): ReactNode[] => {
	const out: ReactNode[] = [];
	let text: ReactNode[] = [];
	const flush = () => {
		if (text.length > 0) {
			out.push(
				<Text key={`label-${out.length}`} className={labelClass}>
					{text}
				</Text>,
			);
		}
		text = [];
	};
	for (const child of Children.toArray(children)) {
		if (isValidElement(child)) {
			flush();
			// Busy: the spinner replaces the elements (icons) one for one, so the label keeps its width.
			out.push(spinner ? <Fragment key={`spinner-${out.length}`}>{spinner}</Fragment> : child);
		} else {
			text.push(child);
		}
	}
	flush();
	return out;
};

// Same gap as `buttonVariants`, kept on the label wrapper that hides the label while busy.
const labelGap = (size?: ButtonSize) => (size === 'xs' || size === 'sm' ? 'gap-1' : 'gap-1.5');

const ButtonRoot = ({
	variant,
	size,
	disabled,
	loading,
	onPress,
	className,
	labelClassName,
	accessibilityLabel,
	children,
}: ButtonProps) => {
	const off = Boolean(disabled || loading);
	const labelClass = cn(buttonTextVariants({ variant, size }), labelClassName);
	const hasIcon = Children.toArray(children).some(isValidElement);
	// The small ActivityIndicator is ~20 px: a 16 px box (the icon's slot) holds it, so the label keeps its width.
	const spinner = (
		<View key="spinner" className="size-4 items-center justify-center">
			<ActivityIndicator size="small" className={labelClass} />
		</View>
	);
	return (
		<Pressable
			accessibilityRole="button"
			accessibilityLabel={accessibilityLabel}
			accessibilityState={{ disabled: off, busy: Boolean(loading) }}
			disabled={off}
			onPress={onPress}
			className={cn(buttonVariants({ variant, size, disabled: off }), 'active:opacity-80', className)}
		>
			{/* react-native-css maps the className text colour to ActivityIndicator's `color` prop (nativeStyleMapping). */}
			{/* Busy with an icon element in the label: the spinner takes the first icon's slot (the icons go), the text stays.
			    Without one: the label stays, transparent, under an absolute centred spinner. The box never changes. */}
			{loading && !hasIcon && <ActivityIndicator size="small" className={cn('absolute', labelClass)} />}
			<View className={cn('flex flex-row items-center', labelGap(size), loading && !hasIcon && 'opacity-0')}>
				{labelRuns(children, labelClass, loading && hasIcon ? spinner : undefined)}
			</View>
		</Pressable>
	);
};

/** `Button.Skeleton`: the button's silhouette, one hidden bone. */
export const Button = Object.assign(ButtonRoot, { Skeleton: ButtonSkeleton });

export type { ButtonProps, ButtonSize, ButtonSkeletonProps, ButtonVariant } from './button.contract';
