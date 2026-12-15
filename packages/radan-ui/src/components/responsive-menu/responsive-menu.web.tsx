import { Dialog } from '@base-ui/react/dialog';
import { Menu } from '@base-ui/react/menu';
import { useEffect, useState, type ReactNode } from 'react';

import { cn } from '../../lib/cn';
import {
	MenuContext,
	SheetHandlersContext,
	TitleContext,
	useMenu,
	useSheetHandlers,
	useTitle,
} from './responsive-menu.context';
import type {
	ResponsiveMenuContentProps,
	ResponsiveMenuOptionProps,
	ResponsiveMenuPartProps,
	ResponsiveMenuProps,
} from './responsive-menu.contract';
import { useSheetDrag } from './responsive-menu.drag';
import {
	OptionIconSkeleton,
	OptionLabelSkeleton,
	OptionMetaSkeleton,
	OptionSkeleton,
} from './responsive-menu.skeleton.web';
import {
	dropdownHeading,
	dropdownOptionBox,
	dropdownPopup,
	dropdownSeparator,
	dropdownSubtitle,
	optionDisabled,
	optionIconDropdown,
	optionIconSheet,
	optionLabel,
	optionMeta,
	sheetBackdrop,
	sheetGrab,
	sheetHandle,
	sheetOptionBox,
	sheetOptionChecked,
	sheetPopup,
	sheetScroll,
	sheetSeparator,
	sheetSubtitle,
	sheetTitle,
} from './responsive-menu.variants';

// Platform states live here (hover:, focus-visible:), the shared geometry is in responsive-menu.variants.
const sheetOptionState =
	'enabled:cursor-pointer enabled:hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none outline-none';
const dropdownOptionState = 'data-highlighted:bg-secondary data-disabled:pointer-events-none';

const Check = ({ className }: { className?: string }) => (
	<svg
		aria-hidden
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={2.5}
		strokeLinecap="round"
		strokeLinejoin="round"
		className={className}
	>
		<path d="M5 12.5l4.5 4.5L19 7.5" />
	</svg>
);

/**
 * One choice among options: a bottom sheet below `md`, a dropdown from `md`, chosen by a CSS media query (the root
 * renders its children once per surface and hides one, so there is no resize flash and nothing to measure).
 * Compose `ResponsiveMenu.Trigger` and `ResponsiveMenu.Content` (`Title`, `Subtitle`, `Heading`, `Option`, `Separator`).
 */
const ResponsiveMenuRoot = ({
	value,
	onChange,
	allowCurrent = false,
	align = 'start',
	children,
}: ResponsiveMenuProps) => {
	// One open state per surface: the hidden one's popup is portaled out of its hidden span and would show too.
	const [sheetOpen, setSheetOpen] = useState(false);
	const [dropdownOpen, setDropdownOpen] = useState(false);
	// Crossing `md` swaps the surface: close both, so a sheet never stays open under a dropdown layout (or the reverse).
	useEffect(() => {
		// jsdom has no matchMedia.
		const query = window.matchMedia?.('(min-width: 48rem)');
		if (!query) {
			return;
		}
		const close = () => {
			setSheetOpen(false);
			setDropdownOpen(false);
		};
		query.addEventListener('change', close);
		return () => query.removeEventListener('change', close);
	}, []);
	// Choosing the option already chosen changes nothing, unless `allowCurrent`: it only closes the menu.
	const pick = (next: string) => {
		if (allowCurrent || next !== value) {
			onChange(next);
		}
	};
	return (
		<>
			<span className="contents max-md:hidden">
				<MenuContext
					value={{
						mode: 'dropdown',
						value,
						pick: (v) => {
							pick(v);
							setDropdownOpen(false);
						},
						close: () => setDropdownOpen(false),
						align,
					}}
				>
					<Menu.Root open={dropdownOpen} onOpenChange={setDropdownOpen}>
						{children}
					</Menu.Root>
				</MenuContext>
			</span>
			<span className="contents md:hidden">
				<MenuContext
					value={{
						mode: 'sheet',
						value,
						pick: (v) => {
							pick(v);
							setSheetOpen(false);
						},
						close: () => setSheetOpen(false),
						align,
					}}
				>
					<Dialog.Root open={sheetOpen} onOpenChange={setSheetOpen}>
						{children}
					</Dialog.Root>
				</MenuContext>
			</span>
		</>
	);
};

export type ResponsiveMenuTriggerProps = Omit<Menu.Trigger.Props, 'className' | 'handle'> & { className?: string };

/** Opens the menu. `render={<Button … />}` (or any element) is the button; without it a plain `<button>`. */
const ResponsiveMenuTrigger = (props: ResponsiveMenuTriggerProps) => {
	if (useMenu().mode === 'dropdown') {
		return <Menu.Trigger data-slot="responsive-menu-trigger" {...props} />;
	}
	// SAFETY: the two triggers differ only in their `handle` prop, which this part never exposes.
	return <Dialog.Trigger data-slot="responsive-menu-trigger" {...(props as Dialog.Trigger.Props)} />;
};

const SheetContent = ({
	title,
	className,
	maxHeight = '80vh',
	closeLabel = 'Close',
	children,
}: ResponsiveMenuContentProps) => {
	const { close } = useMenu();
	const { popupRef, backdropRef, handlers } = useSheetDrag(close);
	return (
		<Dialog.Portal>
			{/* Rendered even when nested (a sheet opened from a drawer): Base UI skips a nested dialog's backdrop otherwise. */}
			<Dialog.Backdrop ref={backdropRef} forceRender className={sheetBackdrop} />
			<Dialog.Popup
				ref={popupRef}
				data-slot="responsive-menu-content"
				data-mode="sheet"
				aria-label={title}
				// The focus goes to the sheet itself, not to its first control (the keyboard-only close button).
				initialFocus={popupRef}
				style={{ maxHeight }}
				className={cn(sheetPopup, className)}
			>
				<SheetHandlersContext value={handlers}>
					<div {...handlers} className={sheetGrab}>
						<div aria-hidden className={sheetHandle} />
					</div>
					<div className={sheetScroll}>{children}</div>
					{/* No visible x, as in a native sheet: swipe, backdrop or Escape close it. The button is for screen readers and shows when a keyboard reaches it. */}
					<Dialog.Close
						aria-label={closeLabel}
						className="sr-only rounded-control focus-visible:not-sr-only focus-visible:flex focus-visible:h-11 focus-visible:items-center focus-visible:justify-center focus-visible:ring-2 focus-visible:ring-ring"
					>
						{closeLabel}
					</Dialog.Close>
				</SheetHandlersContext>
			</Dialog.Popup>
		</Dialog.Portal>
	);
};

const DropdownContent = ({ title, className, children }: ResponsiveMenuContentProps) => {
	const { value, pick, align } = useMenu();
	return (
		<Menu.Portal>
			<Menu.Positioner className="isolate z-50 outline-none" align={align} sideOffset={4} collisionPadding={16}>
				<Menu.Popup
					data-slot="responsive-menu-content"
					data-mode="dropdown"
					aria-label={title}
					className={cn(dropdownPopup, className)}
				>
					<Menu.RadioGroup value={value} onValueChange={(next: string) => pick(next)}>
						{children}
					</Menu.RadioGroup>
				</Menu.Popup>
			</Menu.Positioner>
		</Menu.Portal>
	);
};

/** The surface: the sheet below `md`, the dropdown from `md`. Its children are the same parts in both. */
const ResponsiveMenuContent = (props: ResponsiveMenuContentProps) => {
	const surface = useMenu().mode === 'dropdown' ? <DropdownContent {...props} /> : <SheetContent {...props} />;
	return <TitleContext value={props.title}>{surface}</TitleContext>;
};

/** The sheet's title: it draws `Content`'s `title` unless given children, and is a swipe zone. Not drawn in the dropdown (see `Heading`). */
const ResponsiveMenuTitle = ({ className, children }: ResponsiveMenuPartProps) => {
	const handlers = useSheetHandlers();
	const title = useTitle();
	if (useMenu().mode === 'dropdown') {
		return null;
	}
	return (
		<Dialog.Title {...handlers} className={cn(sheetTitle, className)}>
			{children ?? title}
		</Dialog.Title>
	);
};

/** A line under the title in the sheet, a muted line above the options in the dropdown. */
const ResponsiveMenuSubtitle = ({ className, children }: ResponsiveMenuPartProps) => {
	const handlers = useSheetHandlers();
	if (useMenu().mode === 'dropdown') {
		return <div className={cn(dropdownSubtitle, className)}>{children}</div>;
	}
	return (
		<Dialog.Description {...handlers} className={cn(sheetSubtitle, className)}>
			{children}
		</Dialog.Description>
	);
};

/** The dropdown's muted head line; it also names the radio group for a screen reader. Not drawn in the sheet (see `Title`). */
const ResponsiveMenuHeading = ({ className, children }: ResponsiveMenuPartProps) => {
	if (useMenu().mode === 'sheet') {
		return null;
	}
	return <Menu.GroupLabel className={cn(dropdownHeading, className)}>{children}</Menu.GroupLabel>;
};

const ResponsiveMenuSeparator = ({ className }: { className?: string }) => {
	if (useMenu().mode === 'dropdown') {
		return <Menu.Separator className={cn(dropdownSeparator, className)} />;
	}
	return <div role="separator" className={cn(sheetSeparator, className)} />;
};

/**
 * One option. Its children are the parts you want: `Option.Icon`, `Option.Label`, `Option.Meta`. The checked one carries
 * a check (a ring in the sheet); a `disabled` one is dimmed and cannot be picked.
 */
const ResponsiveMenuOption = ({ value, disabled, className, children }: ResponsiveMenuOptionProps) => {
	const menu = useMenu();
	if (menu.mode === 'dropdown') {
		return (
			<Menu.RadioItem
				value={value}
				disabled={disabled}
				closeOnClick
				data-slot="responsive-menu-option"
				className={cn(dropdownOptionBox, dropdownOptionState, disabled && optionDisabled, className)}
			>
				<span className="pointer-events-none absolute left-2 flex items-center">
					<Menu.RadioItemIndicator>
						<Check className="size-4" />
					</Menu.RadioItemIndicator>
				</span>
				{children}
			</Menu.RadioItem>
		);
	}
	const checked = value === menu.value;
	return (
		<button
			type="button"
			data-slot="responsive-menu-option"
			aria-pressed={checked}
			disabled={disabled}
			onClick={() => menu.pick(value)}
			className={cn(
				sheetOptionBox,
				sheetOptionState,
				checked && sheetOptionChecked,
				disabled && optionDisabled,
				className,
			)}
		>
			{children}
			{checked && <Check className="size-[18px] shrink-0 text-foreground dark:text-primary" />}
		</button>
	);
};

const OptionIcon = ({ className, children }: { className?: string; children?: ReactNode }) => (
	<span className={cn(useMenu().mode === 'sheet' ? optionIconSheet : optionIconDropdown, className)}>{children}</span>
);

const OptionLabel = ({ className, children }: ResponsiveMenuPartProps) => (
	<span className={cn(optionLabel, className)}>{children}</span>
);

const OptionMeta = ({ className, children }: ResponsiveMenuPartProps) => (
	<span className={cn(optionMeta, className)}>{children}</span>
);

/**
 * `ResponsiveMenu` holds the choice; `.Trigger` opens it; `.Content` is the surface (sheet or dropdown) holding
 * `.Title` (sheet), `.Subtitle`, `.Heading` (dropdown), `.Option` (with `.Icon`, `.Label`, `.Meta`) and `.Separator`.
 */
export const ResponsiveMenu = Object.assign(ResponsiveMenuRoot, {
	Trigger: ResponsiveMenuTrigger,
	Content: ResponsiveMenuContent,
	Title: ResponsiveMenuTitle,
	Subtitle: ResponsiveMenuSubtitle,
	Heading: ResponsiveMenuHeading,
	Separator: ResponsiveMenuSeparator,
	Option: Object.assign(ResponsiveMenuOption, {
		Skeleton: OptionSkeleton,
		Icon: Object.assign(OptionIcon, { Skeleton: OptionIconSkeleton }),
		Label: Object.assign(OptionLabel, { Skeleton: OptionLabelSkeleton }),
		Meta: Object.assign(OptionMeta, { Skeleton: OptionMetaSkeleton }),
	}),
});

export type {
	ResponsiveMenuAlign,
	ResponsiveMenuContentProps,
	ResponsiveMenuOptionProps,
	ResponsiveMenuPartProps,
	ResponsiveMenuProps,
	ResponsiveMenuSkeletonPartProps,
} from './responsive-menu.contract';
