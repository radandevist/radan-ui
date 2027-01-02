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
	useMemo,
	useRef,
	useState,
	useSyncExternalStore,
	type HTMLAttributes,
	type KeyboardEvent,
	type MouseEvent,
	type PointerEvent,
	type ReactElement,
	type ReactNode,
} from 'react';

import { cn } from '../../lib/cn';
import { CheckboxMark } from '../checkbox/checkbox.mark.web';
import { checkbox, checkboxForcedColours } from '../checkbox/checkbox.variants';
import { Sheet } from '../sheet/sheet.web';
import { MenuContext, RISE_MS, RootContext, useMenu, useRoot } from './responsive-menu.context';
import type {
	ResponsiveMenuAlign,
	ResponsiveMenuCheckboxItemProps,
	ResponsiveMenuCheckboxItemWebOnlyProps,
	ResponsiveMenuRadioGroupProps,
	ResponsiveMenuContentProps,
	ResponsiveMenuContentWebOnlyProps,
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
	ResponsiveMenuOptionWebOnlyProps,
	ResponsiveMenuActionsProps,
	ResponsiveMenuProps,
	ResponsiveMenuSeparatorProps,
	ResponsiveMenuSubtitleProps,
	ResponsiveMenuTitleProps,
} from './responsive-menu.contract';
import { isDesktop, subscribeDesktop } from './responsive-menu.media.web';
import {
	OptionIconSkeleton,
	OptionLabelSkeleton,
	OptionMetaSkeleton,
	OptionSkeleton,
} from './responsive-menu.skeleton.web';
import {
	checkboxItemBox,
	checkboxItemGrid,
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
	sheetHeading,
	sheetOptionChecked,
	sheetSeparator,
} from './responsive-menu.variants';

// Platform states live here (hover:, focus-visible:), the shared geometry is in responsive-menu.variants.
const sheetOptionState =
	'enabled:cursor-pointer enabled:hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none outline-none';
// Items: a grid (icon, label over description, meta) that grows with a wrapped label or a description.
const itemBox = 'grid grid-cols-[auto_minmax(0,1fr)_auto] content-center items-center text-start';
const dropdownItemBox = `${itemBox} group/item relative min-h-8 cursor-default rounded-md px-2 py-1 text-sm outline-none select-none data-[tone=danger]:text-destructive`;
const sheetItemBox = `${itemBox} group/item min-h-13 w-full shrink-0 rounded-control px-4 py-2 text-[15px] data-[tone=danger]:text-destructive`;
const sheetItemState =
	'cursor-pointer not-aria-disabled:hover:bg-secondary aria-disabled:cursor-not-allowed focus-visible:ring-2 focus-visible:ring-ring outline-none forced-colors:focus-visible:-outline-offset-2 forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-solid';
const dropdownOptionState =
	// Forced colours: the browser puts a plain backplate under text it recolours, which hides HighlightText on Highlight; so the
	// highlighted row (and what it holds) is drawn with the system colours itself.
	'data-highlighted:bg-secondary forced-colors:data-highlighted:[forced-color-adjust:none] forced-colors:data-highlighted:bg-[Highlight] forced-colors:data-highlighted:text-[HighlightText] forced-colors:data-highlighted:*:text-[HighlightText] data-disabled:pointer-events-none';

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
 * A surface's open state and its `run`: close, then run the action once, in the next tick (focus is back on the
 * trigger). Nothing is stored: an action belongs to the press that asked for it, so it never runs later, on another
 * press or another row, and it still runs if the menu unmounts in between. The ref tells a second press of the same
 * opening (a double tap while the menu leaves) that the first one was the press.
 */
const useSurface = (set: (open: boolean) => void) => {
	// Set by the first press of an opening, cleared when the menu opens again.
	const spent = useRef(false);
	const openedAt = useRef(Infinity);
	const setOpen = useCallback(
		(next: boolean) => {
			// A closed sheet counts as rising: while it leaves, its rows slide under the finger and take no pointer press.
			openedAt.current = next ? performance.now() : Infinity;
			if (next) {
				spent.current = false;
			}
			set(next);
		},
		[set],
	);
	const run = useCallback(
		(action?: () => void) => {
			if (spent.current) {
				return;
			}
			spent.current = true;
			setOpen(false);
			setTimeout(() => action?.(), 0);
		},
		[setOpen],
	);
	const rising = useCallback((at: number) => at - openedAt.current < RISE_MS, []);
	return { setOpen, run, rising };
};

type SurfaceState = ReturnType<typeof useSurface>;

/**
 * One context object per surface, rebuilt only when what it holds changes: a press in a long menu of boxes must not
 * re-render every row because the parent did.
 */
const useSurfaceContext = (
	mode: 'sheet' | 'dropdown',
	{ setOpen, run, rising }: SurfaceState,
	{
		value,
		onChange,
		allowCurrent,
		align,
	}: {
		value: string;
		onChange?: (value: string) => void;
		allowCurrent: boolean;
		align: ResponsiveMenuAlign;
	},
) =>
	useMemo(
		() => ({
			mode,
			choice: onChange !== undefined,
			value,
			// Choosing the option already chosen changes nothing, unless `allowCurrent`: it only closes the menu.
			pick: (next: string) => {
				if (onChange && (allowCurrent || next !== value)) {
					onChange(next);
				}
				setOpen(false);
			},
			close: () => setOpen(false),
			run,
			rising: mode === 'sheet' ? rising : undefined,
			align,
		}),
		[mode, value, onChange, allowCurrent, align, setOpen, run, rising],
	);

/** A bottom sheet below `md`, a dropdown from `md`: one trigger, the surface chosen at the press, only it mounted. */
const ResponsiveMenuRoot = ({
	value = '',
	onChange,
	allowCurrent = false,
	align = 'start',
	children,
}: ResponsiveMenuProps | ResponsiveMenuActionsProps) => {
	// The surface is chosen at the press.
	const [open, setOpen] = useState(false);
	const [surface, setSurface] = useState<'sheet' | 'dropdown'>('dropdown');
	const sheetId = useId();
	// The sheet gives the focus back to it.
	const opener = useRef<HTMLElement | null>(null);
	const state = useSurface(setOpen);
	const close = state.setOpen;
	// Crossing `md` closes the menu.
	const desktop = useSyncExternalStore(subscribeDesktop, isDesktop, () => true);
	useEffect(() => subscribeDesktop(() => close(false)), [close]);
	const menu = useSurfaceContext(surface, state, { value, onChange, allowCurrent, align });
	const sheetOpen = open && surface === 'sheet';
	// The trigger gets the focus back, unless an action has moved it to a dialog of its own.
	const giveFocusBack = () => {
		const active = document.activeElement;
		if (active && active !== document.body && !active.closest('[data-slot=responsive-menu-content]')) {
			return false;
		}
		return opener.current;
	};
	const root = { surface, menu, sheetOpen, close, sheetId, desktop, giveFocusBack };
	// A menu of actions may sit in a pressable row: React events cross the portals, so a press on its trigger, an item
	// (a link too) or the backdrop would run the row's own click. Only those menus stop the press (a choice menu never
	// did). Only Enter and Space are stopped on the keyboard side. `AppShell.Drawer` hears link presses in the capture
	// phase, and an app's own listener above a menu of actions must do the same.
	const protect = onChange === undefined;
	const keepInside = (event: MouseEvent | KeyboardEvent) => {
		if (!('key' in event) || event.key === 'Enter' || event.key === ' ') {
			event.stopPropagation();
		}
	};
	// A held Enter repeats: it would open, act, reopen, act, or flicker a box. Only the first key press counts (in any menu).
	const ignoreRepeat = (event: KeyboardEvent) => {
		if (event.repeat && (event.key === 'Enter' || event.key === ' ') && !isTypingTarget(event.target)) {
			event.preventDefault();
			event.stopPropagation();
		}
	};
	const guard = protect
		? { onClick: keepInside, onKeyDown: keepInside, onKeyDownCapture: ignoreRepeat }
		: { onKeyDownCapture: ignoreRepeat };
	return (
		// react-doctor-disable-next-line react-doctor/no-static-element-interactions -- not a control
		<span className="contents" {...guard}>
			<RootContext value={root}>
				{/* The dropdown's root is always there (it owns the trigger: arrows, press and drag); the press hands a narrow window to the sheet, which is mounted then. */}
				<Menu.Root
					open={open && surface === 'dropdown'}
					onOpenChange={(next, details) => {
						if (details.trigger instanceof HTMLElement) {
							opener.current = details.trigger;
						}
						const phone = next && !isDesktop();
						if (phone) {
							details.cancel();
						}
						if (next) {
							setSurface(phone ? 'sheet' : 'dropdown');
						}
						// Mounted shut, then opened: a dialog mounted open does not rise.
						if (phone) {
							requestAnimationFrame(() => {
								if (!isDesktop()) {
									close(true);
								}
							});
						} else {
							close(next);
						}
					}}
				>
					{children}
				</Menu.Root>
			</RootContext>
		</span>
	);
};

export type ResponsiveMenuTriggerProps = Omit<Menu.Trigger.Props, 'className' | 'handle'> & { className?: string };

/**
 * Opens the menu. `render={<Button … />}` (or any element) is the button; without it a plain `<button>`.
 */
const ResponsiveMenuTrigger = (props: ResponsiveMenuTriggerProps) => {
	const { sheetOpen, sheetId, desktop } = useRoot();
	return (
		<Menu.Trigger
			data-slot="responsive-menu-trigger"
			aria-haspopup={desktop ? 'menu' : 'dialog'}
			// The dropdown says these itself.
			{...(sheetOpen ? { 'aria-expanded': true, 'aria-controls': sheetId, 'data-popup-open': '' } : {})}
			{...props}
		/>
	);
};

const isHead = (part: ReactNode) =>
	isValidElement(part) && (part.type === ResponsiveMenuTitle || part.type === ResponsiveMenuSubtitle);

const rowSelector =
	'[data-slot=responsive-menu-option],[data-slot=responsive-menu-item],[data-slot=responsive-menu-checkbox-item]';

/** A letter typed in a field (a search box in the menu) belongs to the field. */
const isTypingTarget = (target: EventTarget) =>
	target instanceof HTMLElement && (target.isContentEditable || /^(input|textarea|select)$/i.test(target.tagName));

/** Type-ahead for the sheet, with the dropdown's rules: letters typed within a second make one word; focus goes to the next row that starts with it. */
const useTypeahead = () => {
	const typed = useRef<{ text: string; at: number; sheet: EventTarget | null }>({ text: '', at: 0, sheet: null });
	// A space inside a word being typed is a letter, not the press of the focused row.
	const inWord = () => typed.current.text !== '' && Date.now() - typed.current.at <= 1000;
	return {
		onKeyUp: (event: KeyboardEvent<HTMLElement>) => {
			if (event.key === ' ' && inWord() && !isTypingTarget(event.target)) {
				event.preventDefault();
			}
		},
		onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
			if (isTypingTarget(event.target)) {
				return;
			}
			const space = event.key === ' ' && inWord();
			if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey || (event.key === ' ' && !space)) {
				return;
			}
			if (space) {
				event.preventDefault();
			}
			const now = Date.now();
			// A new popup element is a new opening: nothing typed before it counts.
			const fresh = now - typed.current.at > 1000 || typed.current.sheet !== event.currentTarget;
			const text = (fresh ? '' : typed.current.text) + event.key.toLocaleLowerCase();
			typed.current = { text, at: now, sheet: event.currentTarget };
			const rows = [...event.currentTarget.querySelectorAll<HTMLElement>(rowSelector)];
			const from = rows.findIndex((row) => row === document.activeElement);
			// One letter, or one letter repeated: cycle through the rows that start with it, from the next one.
			const cycle = [...text].every((letter) => letter === text[0]);
			const word = cycle ? (text[0] ?? '') : text;
			const start = cycle || from < 0 ? from + 1 : from;
			const ordered = [...rows.slice(start), ...rows.slice(0, start)];
			ordered.find((row) => row.textContent?.trim().toLocaleLowerCase().startsWith(word))?.focus();
		},
	};
};

// The title and the subtitle go in the sheet's header (held on top, a swipe zone), as on native.
const SheetContent = ({
	title,
	className,
	maxHeight,
	closeLabel,
	children,
	side: _side,
	...rest
}: ResponsiveMenuContentProps & ResponsiveMenuContentWebOnlyProps) => {
	const { sheetId, giveFocusBack } = useRoot();
	const parts = Children.toArray(children);
	const typeahead = useTypeahead();
	return (
		<Sheet.Content
			{...rest}
			id={sheetId}
			finalFocus={giveFocusBack}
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

const DropdownContent = ({
	title,
	className,
	side = 'bottom',
	children,
	maxHeight: _maxHeight,
	closeLabel: _closeLabel,
	...rest
}: ResponsiveMenuContentProps & ResponsiveMenuContentWebOnlyProps) => {
	const { value, pick, align, choice } = useMenu();
	return (
		<Menu.Portal>
			<Menu.Positioner
				className="isolate z-(--menu-layer,var(--sheet-layer,50)) outline-none"
				align={align}
				side={side}
				sideOffset={4}
				collisionPadding={16}
				// Shift along a wide trigger, do not flip.
				collisionAvoidance={{ side: 'flip', align: 'shift' }}
			>
				<Menu.Popup
					{...rest}
					data-slot="responsive-menu-content"
					data-mode="dropdown"
					aria-label={title}
					className={cn(dropdownPopup, className)}
				>
					{/* A menu of actions is no group for a screen reader. */}
					<Menu.RadioGroup
						role={choice ? undefined : 'presentation'}
						value={value}
						onValueChange={(next: string) => pick(next)}
					>
						{children}
					</Menu.RadioGroup>
				</Menu.Popup>
			</Menu.Positioner>
		</Menu.Portal>
	);
};

/** The surface, chosen at the press. */
const ResponsiveMenuContent = (props: ResponsiveMenuContentProps & ResponsiveMenuContentWebOnlyProps) => {
	const { surface, menu, sheetOpen, close } = useRoot();
	return (
		<MenuContext value={menu}>
			{surface === 'dropdown' ? (
				<DropdownContent {...props} />
			) : (
				<Sheet open={sheetOpen} onOpenChange={close}>
					<SheetContent {...props} />
				</Sheet>
			)}
		</MenuContext>
	);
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

const GroupContext = createContext<string | null>(null);

/**
 * The muted head line of a group of items: it names the group (for the dropdown's and the sheet's screen readers) and is
 * drawn in both. Outside a `Group` it is the dropdown's head line only (the sheet has its `Title`).
 */
const ResponsiveMenuHeading = ({ className, children }: ResponsiveMenuHeadingProps) => {
	const groupId = use(GroupContext);
	if (useMenu().mode === 'sheet') {
		if (groupId === null) {
			return null;
		}
		return (
			<div id={groupId} className={cn(sheetHeading, className)}>
				{children}
			</div>
		);
	}
	return (
		<Menu.GroupLabel id={groupId ?? undefined} className={cn(dropdownHeading, className)}>
			{children}
		</Menu.GroupLabel>
	);
};

/** Items that belong together; its `Heading` is drawn above them and names them. */
const ResponsiveMenuGroup = ({ className, children }: ResponsiveMenuGroupProps) => {
	const id = useId();
	if (useMenu().mode === 'dropdown') {
		return (
			<GroupContext value={id}>
				<Menu.Group className={className}>{children}</Menu.Group>
			</GroupContext>
		);
	}
	return (
		<GroupContext value={id}>
			<div role="group" aria-labelledby={id} className={className}>
				{children}
			</div>
		</GroupContext>
	);
};

const ResponsiveMenuSeparator = ({ className }: ResponsiveMenuSeparatorProps) => {
	if (useMenu().mode === 'dropdown') {
		return <Menu.Separator className={cn(dropdownSeparator, className)} />;
	}
	// react-doctor-disable-next-line react-doctor/prefer-tag-over-role -- same markup and pixels as the dropdown's separator (a div); an `<hr>` brings its own default border and margin
	return <div role="separator" className={cn(sheetSeparator, className)} />;
};

/** One option; the checked one carries a check (a ring in the sheet). */
const ResponsiveMenuOption = ({
	value,
	disabled,
	className,
	children,
	...rest
}: ResponsiveMenuOptionProps & ResponsiveMenuOptionWebOnlyProps) => {
	const menu = useMenu();
	if (menu.mode === 'dropdown') {
		return (
			<Menu.RadioItem
				{...rest}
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
	return (
		<SheetOption {...rest} value={value} disabled={disabled} className={className}>
			{children}
		</SheetOption>
	);
};

const SheetOption = ({
	value,
	disabled,
	className,
	children,
	...rest
}: ResponsiveMenuOptionProps & ResponsiveMenuOptionWebOnlyProps) => {
	const menu = useMenu();
	const radio = use(RadioContext);
	const rise = useRiseGuard();
	const checked = value === (radio ? radio.value : menu.value);
	return (
		<button
			{...rest}
			type="button"
			data-slot="responsive-menu-option"
			role={radio ? 'radio' : undefined}
			aria-checked={radio ? checked : undefined}
			aria-pressed={radio ? undefined : checked}
			disabled={disabled}
			onPointerDown={rise.onPointerDown}
			onClick={(event) => {
				if (rise.ignore(event)) {
					return;
				}
				if (radio) {
					// A radio row in a menu of actions: the group takes the value, the menu closes.
					if (!checked) {
						radio.onValueChange(value);
					}
					menu.close();
					return;
				}
				menu.pick(value);
			}}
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

/**
 * The sheet rises under the finger that opened it: a pointer press that began less than `RISE_MS` after the opening (the
 * second tap of a double tap) is ignored. A click with no pointer (`detail === 0`) never is.
 */
const useRiseGuard = () => {
	const { rising } = useMenu();
	const began = useRef(false);
	return {
		onPointerDown: (event: PointerEvent<HTMLElement>) => {
			began.current = rising?.(event.timeStamp) ?? false;
		},
		ignore: (event: MouseEvent<HTMLElement>) => {
			const early = began.current && event.detail > 0;
			began.current = false;
			return early;
		},
	};
};

const moveAmongRadios = (event: KeyboardEvent<HTMLElement>) => {
	// Right to left, the right arrow goes to the previous row.
	const across = getComputedStyle(event.currentTarget).direction === 'rtl' ? -1 : 1;
	const step = { ArrowDown: 1, ArrowRight: across, ArrowUp: -1, ArrowLeft: -across }[event.key];
	if (step === undefined) {
		return;
	}
	const rows = [...event.currentTarget.querySelectorAll<HTMLElement>('[role=radio]:not(:disabled)')];
	const at = rows.findIndex((row) => row === document.activeElement);
	const next = rows[(at + step + rows.length) % rows.length];
	if (next) {
		event.preventDefault();
		next.focus();
	}
};

const RadioContext = createContext<{ value: string; onValueChange: (value: string) => void } | null>(null);

/** Options that make one choice inside a menu of actions: radio rows checked by `value`; a press calls `onValueChange` and closes. */
const ResponsiveMenuRadioGroup = ({
	value,
	onValueChange,
	'aria-label': label,
	children,
}: ResponsiveMenuRadioGroupProps) => {
	const mode = useMenu().mode;
	const group = useMemo(() => ({ value, onValueChange }), [value, onValueChange]);
	const groupId = use(GroupContext);
	const labelledBy = label === undefined ? (groupId ?? undefined) : undefined;
	return (
		<RadioContext value={group}>
			{mode === 'dropdown' ? (
				<Menu.RadioGroup
					value={value}
					onValueChange={(next: string) => {
						// The checked one pressed again changes nothing.
						if (next !== value) {
							onValueChange(next);
						}
					}}
					aria-label={label}
					aria-labelledby={labelledBy}
				>
					{children}
				</Menu.RadioGroup>
			) : (
				// A radio group promises the arrows: they move the focus between its rows (Tab also reaches each).
				<div role="radiogroup" aria-label={label} aria-labelledby={labelledBy} onKeyDown={moveAmongRadios}>
					{children}
				</div>
			)}
		</RadioContext>
	);
};

const ItemContext = createContext({ id: '', describe: (_has: boolean) => {} });

/** One action: a menuitem in the dropdown, a button in the sheet. A press closes the menu, then runs `onSelect` once. */
const ResponsiveMenuItem = ({
	onSelect,
	tone = 'default',
	disabled = false,
	render,
	className,
	children,
	...rest
}: ResponsiveMenuItemProps & ResponsiveMenuItemWebOnlyProps) => {
	const menu = useMenu();
	const descriptionId = useId();
	const [described, setDescribed] = useState(false);
	const itemContext = useMemo(() => ({ id: descriptionId, describe: setDescribed }), [descriptionId]);
	const rise = useRiseGuard();
	const common = {
		// `data-*` and `aria-*` only (the type allows nothing else): no handler of the app can run before `disabled`.
		...rest,
		'data-slot': 'responsive-menu-item',
		'data-tone': tone,
		'aria-disabled': disabled || undefined,
		'aria-describedby': described ? descriptionId : rest['aria-describedby'],
		onPointerDown: menu.mode === 'sheet' ? rise.onPointerDown : undefined,
		onClick: (event: MouseEvent<HTMLElement>) => {
			if (disabled) {
				// A disabled link must not navigate, a disabled button must not submit.
				event.preventDefault();
				return;
			}
			if (menu.mode === 'sheet' && rise.ignore(event)) {
				// The second tap of a double tap on the trigger, landing on the item that rose under the finger.
				event.preventDefault();
				return;
			}
			menu.run(onSelect);
		},
		// A link opens in a new tab on middle click without a click event: keep a disabled one shut too.
		onAuxClick: disabled ? (event: MouseEvent<HTMLElement>) => event.preventDefault() : undefined,
		children: <ItemContext value={itemContext}>{children}</ItemContext>,
	};
	if (menu.mode === 'dropdown') {
		// A disabled item must not close the menu.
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

/** The box of a checkbox item: drawn, the row is the control. */
const ItemBox = ({ checked }: { checked: boolean }) => (
	<span
		aria-hidden
		data-slot="responsive-menu-checkbox"
		data-checked={checked ? '' : undefined}
		className={cn(checkbox, checkboxForcedColours, checkboxItemBox)}
	>
		{checked && <CheckboxMark />}
	</span>
);

/** A choice that stays open: a row with its box, announced as a checkbox. The menu holds no state: the box shows `checked`. */
const ResponsiveMenuCheckboxItem = ({
	checked,
	onCheckedChange,
	disabled = false,
	className,
	children,
	...rest
}: ResponsiveMenuCheckboxItemProps & ResponsiveMenuCheckboxItemWebOnlyProps) => {
	const menu = useMenu();
	const descriptionId = useId();
	const [described, setDescribed] = useState(false);
	const itemContext = useMemo(() => ({ id: descriptionId, describe: setDescribed }), [descriptionId]);
	const rise = useRiseGuard();
	const common = {
		...rest,
		'data-slot': 'responsive-menu-checkbox-item',
		'aria-disabled': disabled || undefined,
		'aria-describedby': described ? descriptionId : rest['aria-describedby'],
		children: (
			<ItemContext value={itemContext}>
				{children}
				<ItemBox checked={checked} />
			</ItemContext>
		),
	};
	if (menu.mode === 'dropdown') {
		return (
			<Menu.CheckboxItem
				{...common}
				checked={checked}
				onCheckedChange={(next: boolean) => {
					if (!disabled) {
						onCheckedChange(next);
					}
				}}
				closeOnClick={false}
				className={cn(dropdownItemBox, checkboxItemGrid, dropdownOptionState, className)}
			/>
		);
	}
	return (
		<SheetItem
			{...common}
			role="checkbox"
			aria-checked={checked}
			onPointerDown={rise.onPointerDown}
			onClick={(event: MouseEvent<HTMLElement>) => {
				if (disabled || rise.ignore(event)) {
					return;
				}
				onCheckedChange(!checked);
			}}
			className={cn(sheetItemBox, checkboxItemGrid, sheetItemState, className)}
		/>
	);
};

const SheetItem = ({ render, ...props }: { render?: ReactElement } & HTMLAttributes<HTMLElement>) =>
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

const ItemDescription = ({ className, children }: ResponsiveMenuItemDescriptionProps) => {
	const { id, describe } = use(ItemContext);
	// The item points at its description only when there is one.
	useEffect(() => {
		describe(true);
		return () => describe(false);
	}, [describe]);
	return (
		<span id={id} className={cn(itemDescription, className)}>
			{children}
		</span>
	);
};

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
	RadioGroup: ResponsiveMenuRadioGroup,
	CheckboxItem: ResponsiveMenuCheckboxItem,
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
	ResponsiveMenuCheckboxItemProps,
	ResponsiveMenuCheckboxItemWebOnlyProps,
	ResponsiveMenuRadioGroupProps,
	ResponsiveMenuContentProps,
	ResponsiveMenuContentWebOnlyProps,
	ResponsiveMenuOptionWebOnlyProps,
	ResponsiveMenuOptionProps,
	ResponsiveMenuActionsProps,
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
