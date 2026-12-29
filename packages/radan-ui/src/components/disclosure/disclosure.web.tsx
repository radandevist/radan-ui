/* oxlint-disable react-doctor/no-multi-component-file -- compound component: its parts live beside the root (docs/rules/composition.md) */
import { useRender } from '@base-ui/react/use-render';
import { Children, createContext, isValidElement, useContext, useId, useState, type ReactNode } from 'react';

import { cn } from '../../lib/cn';
import { Collapse } from '../collapse/collapse.web';
import type {
	DisclosureContentProps,
	DisclosureGroupProps,
	DisclosureHeadingSharedProps,
	DisclosureHeadingWebOnlyProps,
	DisclosureIconProps,
	DisclosureLabelProps,
	DisclosureMetaIconProps,
	DisclosureMetaProps,
	DisclosureProps,
	DisclosureTriggerProps,
	DisclosureWebOnlyProps,
} from './disclosure.contract';
import {
	DisclosureGroupSkeleton,
	DisclosureIconSkeleton,
	DisclosureLabelSkeleton,
	DisclosureMetaSkeleton,
	DisclosureSkeleton,
} from './disclosure.skeleton.web';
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
	disclosureRow,
} from './disclosure.variants';

type DisclosureState = { open: boolean; toggle: () => void; labelId: string; contentId: string };
const DisclosureContext = createContext<DisclosureState | null>(null);
const useDisclosure = () => {
	const state = useContext(DisclosureContext);
	if (!state) {
		throw new Error('Disclosure parts must be inside a <Disclosure>');
	}
	return state;
};

/** Rows stacked with a hairline between them; the bordered block around them is the caller's. */
const DisclosureGroup = ({ className, children }: DisclosureGroupProps) => (
	<div className={cn(disclosureGroup, className)}>{children}</div>
);

export type DisclosureHeadingProps = DisclosureHeadingSharedProps &
	Omit<DisclosureHeadingWebOnlyProps, 'render'> & {
		/** Renders the heading as another element: `render={<h2 />}` sets the level, or a function gets the props. An `h3` by default. */
		render?: useRender.ComponentProps<'h3'>['render'];
	};

/**
 * A section that does not fold: the row's look as a heading (`h3`, or `render`), no chevron. A direct child of
 * `Disclosure`, it keeps the content open whatever `open` says.
 */
const DisclosureHeading = ({ className, children, render }: DisclosureHeadingProps) =>
	useRender({
		defaultTagName: 'h3',
		render,
		props: { className: cn(disclosureRow, className), children },
	});

/** `render={<section />}` (Base UI's `useRender`) changes the element; a `div` by default. */
export type DisclosureWebProps = DisclosureProps &
	Omit<DisclosureWebOnlyProps, 'render'> & {
		/** Renders the fold as another element: `render={<section />}`, or a function gets the props. A `div` by default. */
		render?: useRender.ComponentProps<'div'>['render'];
	};

const DisclosureRoot = ({
	open,
	defaultOpen = false,
	onOpenChange,
	render,
	className,
	children,
}: DisclosureWebProps) => {
	const [inner, setInner] = useState(defaultOpen);
	// A section with a Heading does not fold: its content is always open, whatever `open` says.
	const headed = Children.toArray(children).some((child) => isValidElement(child) && child.type === DisclosureHeading);
	const isOpen = headed || (open ?? inner);
	const labelId = useId();
	const contentId = useId();
	const toggle = () => {
		if (open === undefined) {
			setInner(!isOpen);
		}
		onOpenChange?.(!isOpen);
	};
	const element = useRender({
		defaultTagName: 'div',
		render,
		props: { 'data-open': isOpen || undefined, className, children },
	});
	// react-doctor-disable-next-line react-doctor/jsx-no-constructed-context-values -- the root re-renders for its own `open` state, which is the value; its children come from the same render
	return <DisclosureContext value={{ open: isOpen, toggle, labelId, contentId }}>{element}</DisclosureContext>;
};

// Tabler's chevron-right (MIT), inline: no icon package. A quarter turn down when open; still under reduced motion.
const Chevron = ({ open }: { open: boolean }) => (
	<svg
		aria-hidden
		data-chevron
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={2}
		strokeLinecap="round"
		strokeLinejoin="round"
		className={cn(
			disclosureChevron,
			'transition-[rotate] duration-[240ms] ease-[var(--ease-enter,cubic-bezier(0.22,1,0.36,1))] motion-reduce:transition-none',
			open && 'rotate-90',
		)}
	>
		<path d="M9 6l6 6l-6 6" />
	</svg>
);

/** The row that folds the content: a button (Enter / Space), `aria-expanded`, `aria-controls`; the chevron comes with it. */
const DisclosureTrigger = ({ className, children }: DisclosureTriggerProps) => {
	const { open, toggle, contentId } = useDisclosure();
	return (
		<button
			type="button"
			aria-expanded={open}
			aria-controls={contentId}
			onClick={toggle}
			className={cn(
				disclosureRow,
				'cursor-pointer outline-none hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
				className,
			)}
		>
			{children}
			<Chevron open={open} />
		</button>
	);
};

// The svg inside fills the 20 px slot.
const DisclosureIcon = ({ className, children }: DisclosureIconProps) => (
	<span aria-hidden className={cn(disclosureIcon, '[&_svg]:size-full', className)}>
		{children}
	</span>
);

/** The row's name; it also names the content region (`aria-labelledby`). */
const DisclosureLabel = ({ className, children }: DisclosureLabelProps) => {
	const { labelId } = useDisclosure();
	return (
		<span id={labelId} className={cn(disclosureLabel, className)}>
			{children}
		</span>
	);
};

// The glyph is hidden; its meaning is the visually hidden label (absolute: no gap of its own).
const DisclosureMetaIcon = ({ label, className, children }: DisclosureMetaIconProps) => (
	<>
		<span aria-hidden className={cn(disclosureMetaIcon, '[&_svg]:size-full', className)}>
			{children}
		</span>
		<span className="sr-only">{label}</span>
	</>
);

const isIcon = (part: ReactNode) => isValidElement(part) && part.type === DisclosureMetaIcon;

const DisclosureMeta = ({ tone = 'muted', className, children }: DisclosureMetaProps) => {
	const parts = Children.toArray(children);
	const text = parts.filter((part) => !isIcon(part));
	return (
		<span data-tone={tone} className={cn(disclosureMeta, disclosureMetaFit[tone], disclosureMetaTone[tone], className)}>
			{parts.filter(isIcon)}
			{text.length > 0 && <span className={disclosureMetaText}>{text}</span>}
		</span>
	);
};

/** The folded content, a region named by `Disclosure.Label`, in the library's `Collapse` (mounted but inert while closed). */
const DisclosureContent = ({ className, children }: DisclosureContentProps) => {
	const { open, labelId, contentId } = useDisclosure();
	return (
		<Collapse axis="y" open={open} className="[--collapse-gap:0px]">
			<div id={contentId} role="region" aria-labelledby={labelId} className={cn(disclosureContent, className)}>
				{children}
			</div>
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
