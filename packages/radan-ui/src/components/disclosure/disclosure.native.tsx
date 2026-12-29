/* oxlint-disable react-doctor/no-multi-component-file -- compound component: its parts live beside the root (docs/rules/composition.md) */
import {
	Children,
	cloneElement,
	createContext,
	isValidElement,
	useContext,
	useEffect,
	useId,
	useRef,
	useState,
	type ReactNode,
} from 'react';
// react-doctor-disable-next-line react-doctor/rn-prefer-reanimated -- Animated runs on the native driver (`useNativeDriver`); Reanimated would be a new peer dependency for every app
import { Animated, Easing, Pressable, Text, View } from 'react-native';

import { cn } from '../../lib/cn';
import { useReducedMotion } from '../../lib/reduced-motion.native';
import { Collapse } from '../collapse/collapse.native';
import type {
	DisclosureContentProps,
	DisclosureGroupProps,
	DisclosureHeadingSharedProps,
	DisclosureIconProps,
	DisclosureLabelProps,
	DisclosureMetaIconProps,
	DisclosureMetaProps,
	DisclosureMetaTone,
	DisclosureProps,
	DisclosureTriggerProps,
} from './disclosure.contract';
import {
	DisclosureGroupSkeleton,
	DisclosureIconSkeleton,
	DisclosureLabelSkeleton,
	DisclosureMetaSkeleton,
	DisclosureRows,
	DisclosureSkeleton,
} from './disclosure.skeleton.native';
import {
	disclosureChevron,
	disclosureContent,
	disclosureGroup,
	disclosureIcon,
	disclosureLabel,
	disclosureMeta,
	disclosureMetaFit,
	disclosureMetaIcon,
	disclosureMetaText,
	disclosureMetaTone,
	disclosureNativeChevronGlyph,
	disclosureNativeLabelType,
	disclosureNativeMetaBeforeChevron,
	disclosureNativeMetaType,
	disclosureNativeRow,
} from './disclosure.variants';

type DisclosureState = { open: boolean; toggle: () => void; labelId: string };
const DisclosureContext = createContext<DisclosureState | null>(null);
const useDisclosure = () => {
	const state = useContext(DisclosureContext);
	if (!state) {
		throw new Error('Disclosure parts must be inside a <Disclosure>');
	}
	return state;
};
// Inside a Trigger the chevron follows the meta (the web reads it with `:has(+[data-chevron])`).
const TriggerContext = createContext(false);
const ToneContext = createContext<DisclosureMetaTone>('muted');

// The glyph fills its slot in the given colour: no CSS inheritance on native (an svg that takes className, see
// docs/rules/mobile-native.md « Icons on native »).
const glyph = (children: ReactNode, className: string) =>
	isValidElement<{ className?: string }>(children)
		? cloneElement(children, { className: cn(className, children.props.className) })
		: children;

/** Rows stacked with a hairline between them; the bordered block around them is the caller's. */
const DisclosureGroup = ({ className, children }: DisclosureGroupProps) => (
	<View className={cn(disclosureGroup, className)}>
		<DisclosureRows>{children}</DisclosureRows>
	</View>
);

/** A section that does not fold: the row's look, announced as a heading, no chevron. Keeps the content open. */
const DisclosureHeading = ({ className, children }: DisclosureHeadingSharedProps) => (
	<View accessible accessibilityRole="header" className={cn(disclosureNativeRow, 'flex-row', className)}>
		{children}
	</View>
);

const DisclosureRoot = ({ open, defaultOpen = false, onOpenChange, className, children }: DisclosureProps) => {
	const [inner, setInner] = useState(defaultOpen);
	// A section with a Heading does not fold: its content is always open, whatever `open` says.
	const headed = Children.toArray(children).some((child) => isValidElement(child) && child.type === DisclosureHeading);
	const isOpen = headed || (open ?? inner);
	const labelId = useId();
	const toggle = () => {
		if (open === undefined) {
			setInner(!isOpen);
		}
		onOpenChange?.(!isOpen);
	};
	return (
		// react-doctor-disable-next-line react-doctor/jsx-no-constructed-context-values -- the root re-renders for its own `open` state, which is the value; its children come from the same render
		<DisclosureContext value={{ open: isOpen, toggle, labelId }}>
			<View className={className}>{children}</View>
		</DisclosureContext>
	);
};

// The web's turn: 240 ms on the enter curve.
const turnEasing = Easing.bezier(0.22, 1, 0.36, 1);

// Tabler's chevron-right drawn as two borders of a square (no svg on native): a quarter turn down when open, over
// 240 ms (on the native driver), at once under reduced motion (the web's `motion-reduce:transition-none`).
const Chevron = ({ open }: { open: boolean }) => {
	const still = useReducedMotion();
	const [turn] = useState(() => new Animated.Value(open ? 1 : 0));
	// The state it last turned to. A mount moves nothing; a re-run for the same state (reduced motion switched, StrictMode)
	// lands on it, so a stopped turn never stays half-way.
	const turned = useRef(open);
	useEffect(() => {
		if (turned.current === open) {
			turn.setValue(open ? 1 : 0);
			return;
		}
		turned.current = open;
		if (still) {
			turn.setValue(open ? 1 : 0);
			return;
		}
		const animation = Animated.timing(turn, {
			toValue: open ? 1 : 0,
			duration: 240,
			easing: turnEasing,
			useNativeDriver: true,
		});
		animation.start();
		return () => animation.stop();
	}, [open, still, turn]);
	return (
		<View
			accessibilityElementsHidden
			importantForAccessibility="no-hide-descendants"
			className={cn(disclosureChevron, 'items-center justify-center')}
		>
			<Animated.View
				style={{ transform: [{ rotate: turn.interpolate({ inputRange: [0, 1], outputRange: ['-45deg', '45deg'] }) }] }}
			>
				<View className={disclosureNativeChevronGlyph} />
			</Animated.View>
		</View>
	);
};

/** The row that folds the content: a button announced with its expanded state; the chevron comes with it. */
const DisclosureTrigger = ({ className, children }: DisclosureTriggerProps) => {
	const { open, toggle } = useDisclosure();
	return (
		<Pressable
			accessibilityRole="button"
			accessibilityState={{ expanded: open }}
			onPress={toggle}
			// `active:` is the press feedback (the web's `hover:bg-secondary`).
			className={cn(disclosureNativeRow, 'flex-row active:bg-secondary', className)}
		>
			<TriggerContext value>{children}</TriggerContext>
			<Chevron open={open} />
		</Pressable>
	);
};

const DisclosureIcon = ({ className, children }: DisclosureIconProps) => (
	<View
		accessibilityElementsHidden
		importantForAccessibility="no-hide-descendants"
		className={cn(disclosureIcon, className)}
	>
		{glyph(children, 'size-full text-muted-foreground')}
	</View>
);

/** The row's name; it also names the content (`accessibilityLabelledBy`, read by Android). */
const DisclosureLabel = ({ className, children }: DisclosureLabelProps) => (
	<Text
		nativeID={useDisclosure().labelId}
		numberOfLines={1}
		className={cn(disclosureLabel, 'shrink', disclosureNativeLabelType, className)}
	>
		{children}
	</Text>
);

// The glyph is hidden behind its label: the slot is read as the tone in words ("Warning:"), before the text.
const DisclosureMetaIcon = ({ label, className, children }: DisclosureMetaIconProps) => (
	<View accessibilityLabel={label} className={cn(disclosureMetaIcon, className)}>
		{glyph(children, cn('size-full', disclosureMetaTone[useContext(ToneContext)]))}
	</View>
);

const isIcon = (part: ReactNode) => isValidElement(part) && part.type === DisclosureMetaIcon;

const DisclosureMeta = ({ tone = 'muted', className, children }: DisclosureMetaProps) => {
	const parts = Children.toArray(children);
	const text = parts.filter((part) => !isIcon(part));
	return (
		<ToneContext value={tone}>
			<View
				className={cn(
					disclosureMeta,
					'flex-row',
					disclosureMetaFit[tone],
					useContext(TriggerContext) && disclosureNativeMetaBeforeChevron,
					className,
				)}
			>
				{parts.filter(isIcon)}
				{text.length > 0 && (
					<Text
						numberOfLines={1}
						className={cn(disclosureMetaText, 'shrink', disclosureNativeMetaType, disclosureMetaTone[tone])}
					>
						{text}
					</Text>
				)}
			</View>
		</ToneContext>
	);
};

/**
 * The folded content in the library's `Collapse` (its height animates; mounted but hidden while closed). Zero gap given
 * back: the content sits right under its row (`0.01px`: react-native-css reads a zero variable as unset).
 */
const DisclosureContent = ({ className, children }: DisclosureContentProps) => {
	const { open, labelId } = useDisclosure();
	return (
		<Collapse axis="y" open={open} className="[--collapse-gap:0.01px]">
			<View accessibilityLabelledBy={labelId} className={cn(disclosureContent, className)}>
				{children}
			</View>
		</Collapse>
	);
};

/**
 * A fold row: `Disclosure.Group` stacks `Disclosure`s; each composes `Disclosure.Trigger` (or `Disclosure.Heading`)
 * holding `Disclosure.Icon`, `Disclosure.Label` and an optional `Disclosure.Meta` (with `Disclosure.Meta.Icon`), then
 * `Disclosure.Content`. Every row part carries its skeleton.
 */
export const Disclosure = Object.assign(DisclosureRoot, {
	Group: Object.assign(DisclosureGroup, { Skeleton: DisclosureGroupSkeleton }),
	Trigger: DisclosureTrigger,
	Heading: DisclosureHeading,
	Icon: Object.assign(DisclosureIcon, { Skeleton: DisclosureIconSkeleton }),
	Label: Object.assign(DisclosureLabel, { Skeleton: DisclosureLabelSkeleton }),
	Meta: Object.assign(DisclosureMeta, { Icon: DisclosureMetaIcon, Skeleton: DisclosureMetaSkeleton }),
	Content: DisclosureContent,
	Skeleton: DisclosureSkeleton,
});

export type {
	DisclosureGroupSkeletonProps,
	DisclosureIconSkeletonProps,
	DisclosureLabelSkeletonProps,
	DisclosureLineSkeletonProps,
	DisclosureMetaIconProps,
	DisclosureMetaProps,
	DisclosureMetaSkeletonProps,
	DisclosureMetaTone,
	DisclosurePartProps,
	DisclosureProps,
	DisclosureSkeletonProps,
} from './disclosure.contract';
