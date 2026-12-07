import { Button as ButtonPrimitive } from '@base-ui/react/button';

import { cn } from '../../lib/cn';
import type { ButtonProps, ButtonSize, ButtonVariant } from './button.contract';
import { ButtonSkeleton } from './button.skeleton.web';
import { buttonTextVariants, buttonVariants } from './button.variants';

/**
 * The web Button takes the shared `ButtonProps` plus everything a native `<button>` takes (`type`, `aria-*`, `ref`,
 * `onClick`, `form`, ...) and Base UI's `render` (a link or menu trigger: `render={<a href="/x" />}` with
 * `nativeButton={false}` and `role="link"`: Base UI defaults a non-button element to `role="button"`, an explicit `role` wins). `onPress` and `onClick` both fire.
 */
export type ButtonWebProps = ButtonProps &
	Omit<ButtonPrimitive.Props, keyof ButtonProps | 'children' | 'className' | 'focusableWhenDisabled'>;

// Hover per variant: web-only states live here, never in button.variants.ts (shared with native).
const hover: Record<ButtonVariant, string> = {
	default: 'hover:bg-primary/80',
	outline: 'hover:bg-muted',
	secondary: 'hover:bg-secondary/80',
	ghost: 'hover:bg-muted',
	destructive: 'hover:bg-destructive/20',
	link: 'underline-offset-4 hover:underline',
};

// Icons in the label are 16 px (an icon-xs button holds a 12 px glyph); a glyph that sets its own size keeps it.
const glyph = (size: ButtonSize = 'default') =>
	size === 'icon-xs' ? '[&_svg:not([class*=size-])]:size-3' : '[&_svg:not([class*=size-])]:size-4';

// Inside the label, before the children. With an icon in the label it takes the icon's slot (the icon is hidden, the
// spinner has the same glyph size); without one the button's busy rules below centre it over the invisible label.
const Spinner = ({ size }: { size?: ButtonSize }) => (
	<svg
		aria-hidden
		data-spinner
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={2}
		strokeLinecap="round"
		className={cn('animate-spin', size === 'icon-xs' ? 'size-3' : 'size-4')}
	>
		<path d="M21 12a9 9 0 1 1-6.2-8.56" />
	</svg>
);

// Base UI's Button gives native-button semantics and `focusableWhenDisabled`: while `loading` the button stays
// focusable (aria-disabled), so focus is not lost and `aria-busy` is announced; a plain `disabled` leaves the tab order.
const ButtonRoot = ({
	variant = 'default',
	size,
	disabled,
	loading,
	onPress,
	className,
	labelClassName,
	accessibilityLabel,
	children,
	onClick,
	...rest
}: ButtonWebProps) => {
	// `loading` and a passed `aria-busy` are the same busy state.
	const ariaBusy = rest['aria-busy'];
	const busy = Boolean(loading || (ariaBusy && ariaBusy !== 'false'));
	return (
		<ButtonPrimitive
			aria-label={accessibilityLabel}
			data-slot="button"
			{...rest}
			disabled={Boolean(disabled || busy)}
			focusableWhenDisabled={busy}
			aria-busy={busy || undefined}
			onClick={(event) => {
				onClick?.(event);
				onPress?.();
			}}
			className={cn(
				buttonVariants({ variant, size, disabled: Boolean(disabled || busy) }),
				'relative inline-flex shrink-0 cursor-pointer select-none whitespace-nowrap outline-none transition-colors',
				'focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none',
				'aria-busy:pointer-events-none',
				// Busy, label with an icon: the icon is hidden and the spinner (static) takes its slot, the text stays.
				'aria-busy:[&>span:has(svg:not([data-spinner]))_svg:not([data-spinner])]:hidden',
				// Busy, label without an icon: the label keeps its box, invisible; the spinner is centred over the button.
				'aria-busy:[&>span:not(:has(svg:not([data-spinner])))]:invisible',
				'aria-busy:[&>span:not(:has(svg:not([data-spinner])))>[data-spinner]]:visible',
				'aria-busy:[&>span:not(:has(svg:not([data-spinner])))>[data-spinner]]:absolute',
				'aria-busy:[&>span:not(:has(svg:not([data-spinner])))>[data-spinner]]:inset-0',
				'aria-busy:[&>span:not(:has(svg:not([data-spinner])))>[data-spinner]]:m-auto',
				hover[variant],
				// The label's text (colour, size, weight) sits on the button and the span inherits it, so a `text-*` in
				// `className` reaches the label; `labelClassName` still overrides on the span.
				buttonTextVariants({ variant, size }),
				glyph(size),
				className,
			)}
		>
			<span className={cn('inline-flex items-center gap-[inherit] [&_svg]:shrink-0', labelClassName)}>
				{busy && <Spinner size={size} />}
				{children}
			</span>
		</ButtonPrimitive>
	);
};

/** `Button.Skeleton`: the button's silhouette, one hidden bone. */
export const Button = Object.assign(ButtonRoot, { Skeleton: ButtonSkeleton });

export type { ButtonProps, ButtonSize, ButtonSkeletonProps, ButtonVariant } from './button.contract';
