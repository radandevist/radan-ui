import type { Dialog } from '@base-ui/react/dialog';
import { Menu } from '@base-ui/react/menu';
import { useRender } from '@base-ui/react/use-render';
import {
	Children,
	useCallback,
	createContext,
	isValidElement,
	use,
	useEffect,
	useId,
	useRef,
	useState,
	type ComponentProps,
	type KeyboardEvent,
	type MouseEvent,
	type ReactElement,
	type ReactNode,
} from 'react';

import { cn } from '../../lib/cn';
import { Sheet } from '../sheet/sheet.web';
import { MenuContext, useMenu } from './responsive-menu.context';
import type {
	ResponsiveMenuContentProps,
	ResponsiveMenuGroupProps,
	ResponsiveMenuHeadingProps,
	ResponsiveMenuItemDescriptionProps,
	ResponsiveMenuItemIconProps,
	ResponsiveMenuItemLabelProps,
	ResponsiveMenuItemMetaProps,
	ResponsiveMenuItemProps,
	ResponsiveMenuItemWebOnlyProps,
	ResponsiveMenuOptionIconProps,
	ResponsiveMenuOptionLabelProps,
	ResponsiveMenuOptionMetaProps,
	ResponsiveMenuOptionProps,
	ResponsiveMenuProps,
	ResponsiveMenuSeparatorProps,
	ResponsiveMenuSubtitleProps,
	ResponsiveMenuTitleProps,
} from './responsive-menu.contract';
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
	itemDescription,
	itemLabel,
	itemMeta,
	optionDisabled,
	optionIconDropdown,
	optionIconSheet,
	optionLabel,
	optionMeta,
	sheetOptionBox,
	sheetOptionChecked,
	sheetSeparator,
} from './responsive-menu.variants';

// Platform states live here (hover:, focus-visible:), the shared geometry is in responsive-menu.variants.
const sheetOptionState =
	'enabled:cursor-pointer enabled:hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none outline-none';
// Items: a grid (icon, label over description, meta) that grows with a wrapped label or a description.
const itemBox = 'grid grid-cols-[auto_minmax(0,1fr)_auto] content-center items-center text-start';
const dropdownItemBox = `${itemBox} group/item relative min-h-8 cursor-default rounded-md px-2 py-1 text-sm outline-hidden select-none data-[tone=danger]:text-destructive`;
const sheetItemBox = `${itemBox} group/item min-h-13 w-full shrink-0 rounded-control px-4 py-2 text-[15px] data-[tone=danger]:text-destructive`;
const sheetItemState =
	'cursor-pointer not-aria-disabled:hover:bg-secondary aria-disabled:cursor-not-allowed focus-visible:ring-2 focus-visible:ring-ring outline-hidden';
const dropdownOptionState =
	'data-highlighted:bg-secondary forced-colors:data-highlighted:bg-[Highlight] forced-colors:data-highlighted:text-[HighlightText] data-disabled:pointer-events-none';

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
	value = '',
	onChange,
	allowCurrent = false,
	align = 'start',
	children,
}: ResponsiveMenuProps) => {
	// One open state per surface: the hidden one's popup is portaled out of its hidden span and would show too.
	const [sheetOpen, setSheetOpen] = useState(false);
	const [dropdownOpen, setDropdownOpen] = useState(false);
	// What an `Item` asked to run once its menu is closed.
	const pending = useRef<(() => void) | null>(null);
	const flush = useCallback(() => {
		const action = pending.current;
		pending.current = null;
		action?.();
	}, []);
	// The sheet has no "closed" callback: its state is the closed signal, one tick later so the focus is back on the trigger.
	useEffect(() => {
		if (sheetOpen || !pending.current) {
			return;
		}
		const timer = setTimeout(flush, 0);
		return () => clearTimeout(timer);
	}, [sheetOpen, flush]);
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
		if (onChange && (allowCurrent || next !== value)) {
			onChange(next);
		}
	};
	// The menu sits in a row that may be pressable: React events cross the portals, so a press on the trigger, an item
	// or the backdrop would run the row's own click. Only Enter and Space are stopped on the keyboard side.
	const keepInside = (event: MouseEvent | KeyboardEvent) => {
		if (!('key' in event) || event.key === 'Enter' || event.key === ' ') {
			event.stopPropagation();
		}
	};
	return (
		<>
			{/* react-doctor-disable-next-line react-doctor/no-static-element-interactions -- not a control: it only keeps the menu's events out of the row that holds it */}
			<span className="contents max-md:hidden" onClick={keepInside} onKeyDown={keepInside}>
				<MenuContext
					value={{
						mode: 'dropdown',
						value,
						pick: (v) => {
							pick(v);
							setDropdownOpen(false);
						},
						close: () => setDropdownOpen(false),
						run: (action) => {
							pending.current = action ?? null;
							setDropdownOpen(false);
						},
						align,
					}}
				>
					<Menu.Root
						open={dropdownOpen}
						onOpenChange={setDropdownOpen}
						onOpenChangeComplete={(open) => {
							if (!open) {
								flush();
							}
						}}
					>
						{children}
					</Menu.Root>
				</MenuContext>
			</span>
			{/* react-doctor-disable-next-line react-doctor/no-static-element-interactions -- same as above */}
			<span className="contents md:hidden" onClick={keepInside} onKeyDown={keepInside}>
				<MenuContext
					value={{
						mode: 'sheet',
						value,
						pick: (v) => {
							pick(v);
							setSheetOpen(false);
						},
						close: () => setSheetOpen(false),
						run: (action) => {
							pending.current = action ?? null;
							setSheetOpen(false);
						},
						align,
					}}
				>
					<Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
						{children}
					</Sheet>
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
	return <Sheet.Trigger data-slot="responsive-menu-trigger" {...(props as Dialog.Trigger.Props)} />;
};

const isHead = (part: ReactNode) =>
	isValidElement(part) && (part.type === ResponsiveMenuTitle || part.type === ResponsiveMenuSubtitle);

const rowSelector = '[data-slot=responsive-menu-option],[data-slot=responsive-menu-item]';

/**
 * Type-ahead for the sheet (the dropdown has Base UI's): typing letters moves the focus to the next row whose text starts
 * with them, so a list of 100 is reachable from a keyboard. The typed letters are forgotten after a second.
 */
const useTypeahead = () => {
	const typed = useRef({ text: '', at: 0 });
	// A space inside a word being typed is a letter, not the press of the focused row.
	const inWord = () => typed.current.text !== '' && Date.now() - typed.current.at <= 1000;
	return {
		onKeyUp: (event: KeyboardEvent<HTMLElement>) => {
			if (event.key === ' ' && inWord()) {
				event.preventDefault();
			}
		},
		onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
			const space = event.key === ' ' && inWord();
			if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey || (event.key === ' ' && !space)) {
				return;
			}
			if (space) {
				event.preventDefault();
			}
			const now = Date.now();
			typed.current = {
				text: (now - typed.current.at > 1000 ? '' : typed.current.text) + event.key.toLowerCase(),
				at: now,
			};
			const rows = [...event.currentTarget.querySelectorAll<HTMLElement>(rowSelector)];
			const from = rows.findIndex((row) => row === document.activeElement);
			const ordered = [...rows.slice(from + 1), ...rows.slice(0, from + 1)];
			ordered.find((row) => row.textContent?.trim().toLowerCase().startsWith(typed.current.text))?.focus();
		},
	};
};

// The title and the subtitle go in the sheet's header (held on top, a swipe zone), as on native.
const SheetContent = ({ title, className, maxHeight, closeLabel, children }: ResponsiveMenuContentProps) => {
	const parts = Children.toArray(children);
	const typeahead = useTypeahead();
	return (
		<Sheet.Content
			data-slot="responsive-menu-content"
			data-mode="sheet"
			title={title}
			className={className}
			maxHeight={maxHeight}
			closeLabel={closeLabel}
			{...typeahead}
		>
			<Sheet.Header>{parts.filter(isHead)}</Sheet.Header>
			{parts.filter((part) => !isHead(part))}
		</Sheet.Content>
	);
};

const DropdownContent = ({ title, className, side = 'bottom', children }: ResponsiveMenuContentProps) => {
	const { value, pick, align } = useMenu();
	return (
		<Menu.Portal>
			<Menu.Positioner
				className="isolate z-(--menu-layer,var(--sheet-layer,50)) outline-none"
				align={align}
				side={side}
				sideOffset={4}
				collisionPadding={16}
			>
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
	return useMenu().mode === 'dropdown' ? <DropdownContent {...props} /> : <SheetContent {...props} />;
};

/** The sheet's title: it draws `Content`'s `title` unless given children, and is a swipe zone. Not drawn in the dropdown (see `Heading`). */
const ResponsiveMenuTitle = ({ className, children }: ResponsiveMenuTitleProps) => {
	if (useMenu().mode === 'dropdown') {
		return null;
	}
	return <Sheet.Title className={className}>{children}</Sheet.Title>;
};

/** A line under the title in the sheet, a muted line above the options in the dropdown. */
const ResponsiveMenuSubtitle = ({ className, children }: ResponsiveMenuSubtitleProps) => {
	if (useMenu().mode === 'dropdown') {
		return <div className={cn(dropdownSubtitle, className)}>{children}</div>;
	}
	return <Sheet.Description className={className}>{children}</Sheet.Description>;
};

/** The dropdown's muted head line; it also names the radio group for a screen reader. Not drawn in the sheet (see `Title`). */
const ResponsiveMenuHeading = ({ className, children }: ResponsiveMenuHeadingProps) => {
	if (useMenu().mode === 'sheet') {
		return null;
	}
	return <Menu.GroupLabel className={cn(dropdownHeading, className)}>{children}</Menu.GroupLabel>;
};

/** Items that belong together; its `Heading` names them (dropdown). */
const ResponsiveMenuGroup = ({ className, children }: ResponsiveMenuGroupProps) =>
	useMenu().mode === 'dropdown' ? (
		<Menu.Group className={className}>{children}</Menu.Group>
	) : (
		<div role="group" className={className}>
			{children}
		</div>
	);

const ResponsiveMenuSeparator = ({ className }: ResponsiveMenuSeparatorProps) => {
	if (useMenu().mode === 'dropdown') {
		return <Menu.Separator className={cn(dropdownSeparator, className)} />;
	}
	// react-doctor-disable-next-line react-doctor/prefer-tag-over-role -- same markup and pixels as the dropdown's separator (a div); an `<hr>` brings its own default border and margin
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

const ItemContext = createContext('');

/**
 * One action (a web `Item` is a menuitem in the dropdown, a button in the sheet). Pressing it closes the menu and then
 * runs `onSelect` once. A `disabled` one stays reachable by the keyboard (`aria-disabled`), is read with its
 * `Item.Description` and does nothing. `render={<a href />}` makes it a real link.
 */
const ResponsiveMenuItem = ({
	onSelect,
	tone = 'default',
	disabled = false,
	render,
	className,
	children,
}: ResponsiveMenuItemProps & ResponsiveMenuItemWebOnlyProps) => {
	const menu = useMenu();
	const descriptionId = useId();
	const common = {
		'data-slot': 'responsive-menu-item',
		'data-tone': tone,
		'aria-disabled': disabled || undefined,
		'aria-describedby': descriptionId,
		onClick: (event: MouseEvent) => {
			if (disabled) {
				// A disabled link must not navigate, a disabled button must not submit.
				event.preventDefault();
				return;
			}
			menu.run(onSelect);
		},
		// A link opens in a new tab on middle click without a click event: keep a disabled one shut too.
		onAuxClick: disabled ? (event: MouseEvent) => event.preventDefault() : undefined,
		children: <ItemContext value={descriptionId}>{children}</ItemContext>,
	};
	if (menu.mode === 'dropdown') {
		return (
			<Menu.Item
				{...common}
				render={render}
				closeOnClick={!disabled}
				className={cn(dropdownItemBox, dropdownOptionState, className)}
			/>
		);
	}
	return <SheetItem {...common} render={render} className={cn(sheetItemBox, sheetItemState, className)} />;
};

const SheetItem = ({ render, ...props }: { render?: ReactElement } & ComponentProps<'button'>) =>
	useRender({ defaultTagName: 'button', render, props: { ...props, type: render ? undefined : 'button' } });

const ItemIcon = ({ className, children }: ResponsiveMenuItemIconProps) => (
	<span
		className={cn(
			'col-start-1 row-span-2 flex shrink-0 text-muted-foreground group-aria-disabled/item:opacity-40 group-data-[tone=danger]/item:text-destructive',
			useMenu().mode === 'sheet' ? 'me-3.5 [&>svg]:size-5' : 'me-2 [&>svg]:size-4',
			className,
		)}
	>
		{children}
	</span>
);

const ItemLabel = ({ className, children }: ResponsiveMenuItemLabelProps) => (
	<span className={cn(itemLabel, className)}>{children}</span>
);

const ItemDescription = ({ className, children }: ResponsiveMenuItemDescriptionProps) => (
	<span id={use(ItemContext)} className={cn(itemDescription, className)}>
		{children}
	</span>
);

const ItemMeta = ({ className, children }: ResponsiveMenuItemMetaProps) => (
	<span className={cn(itemMeta, className)}>{children}</span>
);

const OptionIcon = ({ className, children }: ResponsiveMenuOptionIconProps) => (
	<span className={cn(useMenu().mode === 'sheet' ? optionIconSheet : optionIconDropdown, className)}>{children}</span>
);

const OptionLabel = ({ className, children }: ResponsiveMenuOptionLabelProps) => (
	<span className={cn(optionLabel, className)}>{children}</span>
);

const OptionMeta = ({ className, children }: ResponsiveMenuOptionMetaProps) => (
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
	Group: ResponsiveMenuGroup,
	Separator: ResponsiveMenuSeparator,
	Item: Object.assign(ResponsiveMenuItem, {
		Icon: ItemIcon,
		Label: ItemLabel,
		Description: ItemDescription,
		Meta: ItemMeta,
	}),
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
	ResponsiveMenuGroupProps,
	ResponsiveMenuHeadingProps,
	ResponsiveMenuItemDescriptionProps,
	ResponsiveMenuItemIconProps,
	ResponsiveMenuItemLabelProps,
	ResponsiveMenuItemMetaProps,
	ResponsiveMenuItemProps,
	ResponsiveMenuItemWebOnlyProps,
	ResponsiveMenuMetaSkeletonProps,
	ResponsiveMenuMetaSkeletonWebOnlyProps,
	ResponsiveMenuOptionIconProps,
	ResponsiveMenuOptionLabelProps,
	ResponsiveMenuOptionMetaProps,
	ResponsiveMenuOptionSkeletonProps,
	ResponsiveMenuPartProps,
	ResponsiveMenuProps,
	ResponsiveMenuSeparatorProps,
	ResponsiveMenuSkeletonPartProps,
	ResponsiveMenuSubtitleProps,
	ResponsiveMenuTitleProps,
	ResponsiveMenuTriggerNativeOnlyProps,
	ResponsiveMenuTriggerSharedProps,
	ResponsiveMenuIconSkeletonProps,
} from './responsive-menu.contract';
