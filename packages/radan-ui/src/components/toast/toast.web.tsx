import { type CSSProperties, useSyncExternalStore } from 'react';
import { Toaster as Sonner, type ToasterProps as SonnerToasterProps } from 'sonner';

import { cn } from '../../lib/cn';
import {
	ToastAction,
	ToastContent,
	ToastDescription,
	ToastIcon,
	ToastLabel,
	ToastRoot,
	ToastTile,
	ToastTime,
	ToastTitle,
} from './toast.card.web';
import type { ToasterBaseProps } from './toast.contract';
import {
	ToastActionSkeleton,
	ToastContentSkeleton,
	ToastDescriptionSkeleton,
	ToastIconSkeleton,
	ToastLabelSkeleton,
	ToastSkeleton,
	ToastTimeSkeleton,
	ToastTitleSkeleton,
} from './toast.skeleton.web';
import { toastCard } from './toast.variants';

/**
 * The web `<Toaster />`: the shared props, and everything else sonner's `<Toaster>` takes passes through (`duration`,
 * `dir`, `hotkey`, `position`, `offset`, `expand`, `visibleToasts`, `className`, …), except what the card owns. No
 * `closeButton`: the apps' rule is no visible ✕ (a toast closes by timeout, swipe or its action), so it is not offered.
 */
export type ToasterProps = Omit<
	SonnerToasterProps,
	'icons' | 'style' | 'toastOptions' | 'theme' | 'containerAriaLabel' | 'closeButton'
> &
	ToasterBaseProps;

const MD = '(min-width: 768px)';
const subscribe = (notify: () => void) => {
	const query = window.matchMedia?.(MD);
	query?.addEventListener('change', notify);
	return () => query?.removeEventListener('change', notify);
};
// Server and first render pick the narrow side: the toaster shows nothing until the first toast, long after hydration.
const useFromMd = () =>
	useSyncExternalStore(
		subscribe,
		() => window.matchMedia?.(MD).matches ?? false,
		() => false,
	);

// Below md the toast slides down over the header like an Android notification: an 8 px gap under the status area.
const TOP = 'calc(env(safe-area-inset-top) + 8px)';
// From md the stack sits 24 px from the bottom-right corner (DESIGN §7).
const DESKTOP = 24;

// Sonner owns the position, the stack and the swipe; this only dresses its markup. Its own stylesheet is one level more
// specific than a utility, hence the `!`. The label and the time are CSS strings set on the toaster (`--toast-label-*`,
// `--toast-time`) and painted in ::before / ::after of the content, so nothing here knows the language.
const types = ['success', 'error', 'warning', 'info', 'loading'] as const;
const content = cn(
	'min-w-0! flex-1!',
	// A plain toast() has no icon tile: a spacer keeps its text aligned with the typed cards.
	'[li:not([data-type]):not(:has([data-icon]))_&]:ps-[52px]',
	'before:mb-0.5 before:block before:pe-[72px] before:text-[11px] before:leading-[1.3] before:font-semibold',
	'before:tracking-[0.08em] before:text-muted-foreground before:uppercase',
	'before:content-[var(--toast-label-default)]',
	'group-data-[type=success]:before:content-[var(--toast-label-success)]',
	'group-data-[type=error]:before:content-[var(--toast-label-error)]',
	'group-data-[type=warning]:before:content-[var(--toast-label-warning)]',
	'group-data-[type=info]:before:content-[var(--toast-label-info)]',
	'group-data-[type=loading]:before:content-[var(--toast-label-loading)]',
	// On the content, not on the card: sonner's own ::after is the hover bridge between stacked toasts.
	'after:absolute after:top-3.5 after:end-4 after:text-xs after:leading-[1.3] after:text-muted-foreground',
	'after:content-[var(--toast-time)]',
);
// `!` on the outline: sonner's own `[data-button]` / card rules reset it, a plain utility would lose.
const ring = 'focus-visible:outline-2! focus-visible:outline-offset-2! focus-visible:outline-ring!';
const toast = cn(
	'group border-transparent! font-[inherit]! text-[13px]! text-foreground!',
	toastCard,
	ring,
	// An action chip sits at the bottom right under the time: 76 px tall so they never meet; a collapsed card behind the
	// front one keeps sonner's front height so it never overhangs its stack slot.
	"[&:has([data-button]):not([data-expanded='false'][data-front='false'])]:min-h-[76px]",
);
// A 44 px target on a phone.
const action = cn(
	'h-8! self-end! rounded-md! bg-secondary! px-3! text-[13px]! font-medium! text-foreground! max-md:h-11! font-[inherit]!',
	ring,
);

export const Toaster = ({ labels, now, theme = 'light', ...rest }: ToasterProps) => {
	const fromMd = useFromMd();
	const entries = Object.entries(labels).map(([type, text]) => [`--toast-label-${type}`, JSON.stringify(text)]);
	entries.push(['--width', 'min(400px, calc(100vw - 24px))']);
	if (now !== undefined) {
		entries.push(['--toast-time', JSON.stringify(now)]);
	}
	const vars = Object.fromEntries(entries);
	return (
		<Sonner
			position={fromMd ? 'bottom-right' : 'top-center'}
			offset={{ top: TOP, right: DESKTOP, bottom: DESKTOP }}
			mobileOffset={{ top: TOP, left: 12, right: 12 }}
			{...rest}
			// Sonner's own `[data-sonner-toaster]{font-family:…}` sits on the list, so the card can only inherit that: override it here.
			className={cn('font-[inherit]!', rest.className)}
			theme={theme}
			icons={Object.fromEntries(types.map((type) => [type, <ToastTile key={type} type={type} />]))}
			// SAFETY: CSSProperties has no index signature for custom properties; every value here is a string.
			style={vars as CSSProperties}
			toastOptions={{
				classNames: {
					toast,
					content,
					title: 'text-[15px]! leading-[1.35]! font-semibold!',
					icon: 'mx-0! size-10!',
					description: 'mt-0.5! leading-[1.4]! text-muted-foreground!',
					actionButton: action,
				},
			}}
		/>
	);
};

export { toast } from 'sonner';

/**
 * The toast card, presentational: `Toast` is the surface, `Toast.Icon` the tile, `Toast.Content` the text column
 * (`Toast.Label`, `Toast.Title`, `Toast.Description`), `Toast.Time` the corner time, `Toast.Action` the chip. The
 * `Toaster` paints this same look on sonner's markup. Each part carries its skeleton.
 */
export const Toast = Object.assign(ToastRoot, {
	Icon: Object.assign(ToastIcon, { Skeleton: ToastIconSkeleton }),
	Content: Object.assign(ToastContent, { Skeleton: ToastContentSkeleton }),
	Label: Object.assign(ToastLabel, { Skeleton: ToastLabelSkeleton }),
	Title: Object.assign(ToastTitle, { Skeleton: ToastTitleSkeleton }),
	Description: Object.assign(ToastDescription, { Skeleton: ToastDescriptionSkeleton }),
	Time: Object.assign(ToastTime, { Skeleton: ToastTimeSkeleton }),
	Action: Object.assign(ToastAction, { Skeleton: ToastActionSkeleton }),
	Skeleton: ToastSkeleton,
});

export type {
	ToastActionProps,
	ToastData,
	ToasterBaseProps,
	ToasterLabels,
	ToastPartProps,
	ToastProps,
	ToastSkeletonProps,
	ToastType,
} from './toast.contract';
