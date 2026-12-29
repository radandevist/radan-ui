/* oxlint-disable react-doctor/no-multi-component-file -- compound component: its parts live beside the root (docs/rules/composition.md) */
import { createContext, useContext } from 'react';

import { cn } from '../../lib/cn';
import type { CalloutIconProps, CalloutProps, CalloutTextProps, CalloutTone } from './callout.contract';
import { CalloutIconSkeleton, CalloutSkeleton, CalloutTextSkeleton } from './callout.skeleton.web';
import { callout, calloutIcon, calloutText, calloutTone } from './callout.variants';

const CalloutContext = createContext<CalloutTone>('info');

/** A `role="note"`: read in place, never announced on its own (it is not an alert). */
const CalloutRoot = ({ tone, className, children }: CalloutProps) => (
	<CalloutContext value={tone}>
		<div role="note" data-tone={tone} className={cn(callout, className)}>
			{children}
		</div>
	</CalloutContext>
);

// The glyph is hidden; its meaning is the visually hidden label.
const CalloutIcon = ({ label, className, children }: CalloutIconProps) => {
	const tone = useContext(CalloutContext);
	return (
		<>
			<span aria-hidden className={cn(calloutIcon, calloutTone[tone], '[&_svg]:size-full', className)}>
				{children}
			</span>
			<span className="sr-only">{label}</span>
		</>
	);
};

const CalloutText = ({ className, children }: CalloutTextProps) => (
	<p className={cn(calloutText, className)}>{children}</p>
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
