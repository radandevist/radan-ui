/* oxlint-disable react-doctor/no-multi-component-file -- compound component: its parts live beside the root (docs/rules/composition.md) */
import { cloneElement, createContext, isValidElement, useContext } from 'react';
import { Text, View } from 'react-native';

import { cn } from '../../lib/cn';
import type { CalloutIconProps, CalloutProps, CalloutTextProps, CalloutTone } from './callout.contract';
import { CalloutIconSkeleton, CalloutSkeleton, CalloutTextSkeleton } from './callout.skeleton.native';
import { callout, calloutIcon, calloutNativeLeading, calloutText, calloutTone, calloutType } from './callout.variants';

const CalloutContext = createContext<CalloutTone>('info');

/**
 * One accessible `note` node: the screen reader reads the icon's label then the text,
 * "Warning, check the weight", in place; never announced on its own (it is not an alert).
 */
const CalloutRoot = ({ tone, className, children }: CalloutProps) => (
	<CalloutContext value={tone}>
		<View accessible role="note" className={cn(callout, 'flex-row', className)}>
			{children}
		</View>
	</CalloutContext>
);

// The tone in words is the slot's accessibility label; the glyph takes the 20 px size and the tone's colour itself
// (no CSS inheritance on native: an svg that takes className).
const CalloutIcon = ({ label, className, children }: CalloutIconProps) => {
	const tone = useContext(CalloutContext);
	return (
		<View accessibilityLabel={label} className={cn(calloutIcon, className)}>
			{isValidElement<{ className?: string }>(children)
				? cloneElement(children, {
						className: cn('size-full', calloutTone[tone], children.props.className),
					})
				: children}
		</View>
	);
};

const CalloutText = ({ className, children }: CalloutTextProps) => (
	<Text className={cn(calloutText, calloutType, calloutNativeLeading, className)}>{children}</Text>
);

/** A short inline note: `Callout.Icon` (glyph + its label in words) then `Callout.Text`; the tone colours the icon. */
export const Callout = Object.assign(CalloutRoot, {
	Icon: Object.assign(CalloutIcon, { Skeleton: CalloutIconSkeleton }),
	Text: Object.assign(CalloutText, { Skeleton: CalloutTextSkeleton }),
	Skeleton: CalloutSkeleton,
});

export type {
	CalloutIconProps,
	CalloutProps,
	CalloutSkeletonProps,
	CalloutTextProps,
	CalloutTextSkeletonProps,
	CalloutTone,
} from './callout.contract';
