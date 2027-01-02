import {
	Children,
	cloneElement,
	createContext,
	isValidElement,
	use,
	useMemo,
	useRef,
	useState,
	type ReactNode,
} from 'react';
import { Pressable, Text, View } from 'react-native';

import { cn } from '../../lib/cn';
import { checkbox } from '../checkbox/checkbox.variants';
import { Sheet, type SheetTriggerNativeProps } from '../sheet/sheet.native';
import { MenuContext, RISE_MS, useMenu } from './responsive-menu.context';
import type {
	ResponsiveMenuCheckboxItemProps,
	ResponsiveMenuRadioGroupProps,
	ResponsiveMenuContentProps,
	ResponsiveMenuGroupProps,
	ResponsiveMenuHeadingProps,
	ResponsiveMenuItemDescriptionProps,
	ResponsiveMenuItemIconProps,
	ResponsiveMenuItemLabelProps,
	ResponsiveMenuItemMetaProps,
	ResponsiveMenuItemNativeOnlyProps,
	ResponsiveMenuItemProps,
	ResponsiveMenuOptionIconProps,
	ResponsiveMenuOptionLabelProps,
	ResponsiveMenuOptionMetaProps,
	ResponsiveMenuOptionNativeOnlyProps,
	ResponsiveMenuOptionProps,
	ResponsiveMenuActionsProps,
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
} from './responsive-menu.skeleton.native';
import {
	checkboxNativeStroke,
	itemNativeDescription,
	optionDisabled,
	optionNativeCheck,
	optionNativeCheckStroke,
	optionNativeIcon,
	optionNativeLabel,
	optionNativeMeta,
	sheetNativeHeading,
	sheetOptionBox,
	sheetOptionChecked,
	sheetSeparator,
} from './responsive-menu.variants';

/**
 * One choice among options, native: always the bottom sheet (no `md` breakpoint on native, docs/rules/mobile-native.md),
 * the library's native `Sheet`. Same parts as the web: `ResponsiveMenu.Trigger` and `ResponsiveMenu.Content` (`Title`,
 * `Subtitle`, `Heading`, `Option`, `Separator`). `align` places the web's dropdown and does nothing here.
 */
const ResponsiveMenuRoot = ({
	value = '',
	onChange,
	allowCurrent = false,
	align = 'start',
	children,
}: ResponsiveMenuProps | ResponsiveMenuActionsProps) => {
	const [open, setOpen] = useState(false);
	// Set by the first press of an opening, cleared when the sheet opens again.
	const spent = useRef(false);
	const openedAt = useRef(Infinity);
	const set = (next: boolean) => {
		if (next) {
			spent.current = false;
		}
		// A closed sheet counts as rising: while it leaves, its rows slide under the finger and take no touch.
		openedAt.current = next ? Date.now() : Infinity;
		setOpen(next);
	};
	return (
		<MenuContext
			value={{
				mode: 'sheet',
				choice: true,
				value,
				// Choosing the option already chosen changes nothing, unless `allowCurrent`: it only closes the menu.
				pick: (next) => {
					if (onChange && (allowCurrent || next !== value)) {
						onChange(next);
					}
					set(false);
				},
				close: () => set(false),
				// Close, then run the action once, after the sheet has left: a second modal cannot rise while the first one
				// leaves. Nothing is stored, so a second press (or a reopened menu) never runs an older action.
				run: (action) => {
					if (spent.current) {
						return;
					}
					spent.current = true;
					set(false);
					setTimeout(() => action?.(), 350);
				},
				rising: (at) => at - openedAt.current < RISE_MS,
				align,
			}}
		>
			<Sheet open={open} onOpenChange={set}>
				{children}
			</Sheet>
		</MenuContext>
	);
};

/**
 * A touch that began while the sheet was still rising is the second tap of a double tap on a trigger at the bottom of the
 * screen: the row that rose under the finger must not take it. One rule for `Item` and `Option` (a press with no touch
 * start, a screen reader's activation, always counts).
 */
const useRiseGuard = () => {
	const menu = useMenu();
	const early = useRef(false);
	return {
		onPressIn: () => {
			early.current = menu.rising?.(Date.now()) ?? false;
		},
		ignore: () => {
			const was = early.current;
			early.current = false;
			return was;
		},
	};
};

/** Opens the menu. `render={<Button … />}` is the button (the web's `render`); without it a plain Pressable. */
const ResponsiveMenuTrigger = (props: SheetTriggerNativeProps) => <Sheet.Trigger {...props} />;

/** The sheet's title (a heading and a swipe zone): it draws `Content`'s `title` unless given children. */
const ResponsiveMenuTitle = ({ className, children }: ResponsiveMenuTitleProps) => (
	<Sheet.Title className={className}>{children}</Sheet.Title>
);

/** A muted line under the title. */
const ResponsiveMenuSubtitle = ({ className, children }: ResponsiveMenuSubtitleProps) => (
	<Sheet.Description className={className}>{children}</Sheet.Description>
);

const isHead = (part: ReactNode) =>
	isValidElement(part) && (part.type === ResponsiveMenuTitle || part.type === ResponsiveMenuSubtitle);

/**
 * The sheet: the title and the subtitle in the sheet's fixed header (out of the scroll, a drag zone), then the options announced as a menu named `title` (the header lines
 * are not menu items, so they stay out of the menu's container).
 */
const ResponsiveMenuContent = ({ title, className, maxHeight, closeLabel, children }: ResponsiveMenuContentProps) => {
	const parts = Children.toArray(children);
	return (
		<Sheet.Content title={title} className={className} maxHeight={maxHeight} closeLabel={closeLabel}>
			<Sheet.Header>{parts.filter(isHead)}</Sheet.Header>
			<View accessibilityRole="menu" accessibilityLabel={title}>
				{parts.filter((part) => !isHead(part))}
			</View>
		</Sheet.Content>
	);
};

const GroupContext = createContext(false);

/** A group's head line; outside a `Group` the sheet has its `Title` instead and nothing is drawn (as in the web's sheet). */
const ResponsiveMenuHeading = ({ className, children }: ResponsiveMenuHeadingProps) =>
	use(GroupContext) ? (
		<Text accessibilityRole="header" className={cn(sheetNativeHeading, className)}>
			{children}
		</Text>
	) : null;

/** Items that belong together, under their `Heading`. */
const ResponsiveMenuGroup = ({ className, children }: ResponsiveMenuGroupProps) => (
	<GroupContext value>
		<View className={className}>{children}</View>
	</GroupContext>
);

const ResponsiveMenuSeparator = ({ className }: ResponsiveMenuSeparatorProps) => (
	<View accessibilityElementsHidden importantForAccessibility="no" className={cn(sheetSeparator, className)} />
);

/** The check of the chosen row, drawn: an L turned 45°, foreground (primary in dark), in its 18 px slot. */
const Check = () => (
	<View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" className={optionNativeCheck}>
		<View className={optionNativeCheckStroke} />
	</View>
);

/**
 * One option, a 52 px row announced as a `menuitem` with its selected and disabled state. Its children are the parts
 * you want: `Option.Icon`, `Option.Label`, `Option.Meta`. The chosen one is ringed and checked; a `disabled` one is
 * dimmed and cannot be picked.
 */
const ResponsiveMenuOption = ({
	value,
	disabled = false,
	className,
	children,
	testID,
	accessibilityLabel,
}: ResponsiveMenuOptionProps & ResponsiveMenuOptionNativeOnlyProps) => {
	const menu = useMenu();
	const radio = use(RadioContext);
	const checked = value === (radio ? radio.value : menu.value);
	const rise = useRiseGuard();
	return (
		<Pressable
			testID={testID}
			accessibilityLabel={accessibilityLabel}
			accessibilityRole={radio ? 'radio' : 'menuitem'}
			accessibilityState={radio ? { checked, disabled } : { selected: checked, disabled }}
			disabled={disabled}
			onPressIn={rise.onPressIn}
			onPress={() => {
				if (rise.ignore()) {
					return;
				}
				if (radio) {
					// A radio row in a menu of actions: the group takes the value, the sheet closes.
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
				'flex-row active:bg-secondary',
				checked && sheetOptionChecked,
				disabled && optionDisabled,
				className,
			)}
		>
			{children}
			{checked && <Check />}
		</Pressable>
	);
};

const RadioContext = createContext<{ value: string; onValueChange: (value: string) => void } | null>(null);

/** Options that make one choice inside a menu of actions: its `Option`s are radio rows; pressing one calls `onValueChange` and closes the sheet. */
const ResponsiveMenuRadioGroup = ({
	value,
	onValueChange,
	'aria-label': label,
	children,
}: ResponsiveMenuRadioGroupProps) => {
	const group = useMemo(() => ({ value, onValueChange }), [value, onValueChange]);
	return (
		<RadioContext value={group}>
			<View accessibilityRole="radiogroup" accessibilityLabel={label}>
				{children}
			</View>
		</RadioContext>
	);
};

const ItemToneContext = createContext<{ tone: 'default' | 'danger'; disabled: boolean }>({
	tone: 'default',
	disabled: false,
});

/** The 20 px leading icon of an item: muted, destructive in a `danger` item. */
const ItemIcon = ({ className, children }: ResponsiveMenuItemIconProps) => {
	const { tone, disabled } = use(ItemToneContext);
	const danger = tone === 'danger';
	return (
		<View
			accessibilityElementsHidden
			importantForAccessibility="no-hide-descendants"
			className={cn(optionNativeIcon, disabled && optionDisabled, className)}
		>
			{isValidElement<{ className?: string }>(children)
				? cloneElement(children, {
						className: cn('size-full', danger ? 'text-destructive' : 'text-muted-foreground', children.props.className),
					})
				: children}
		</View>
	);
};

/** The label of an item: it wraps, as on the web; destructive in a `danger` item. */
const ItemLabel = ({ className, children }: ResponsiveMenuItemLabelProps) => {
	const { tone, disabled } = use(ItemToneContext);
	return (
		<Text
			className={cn(optionNativeLabel, tone === 'danger' && 'text-destructive', disabled && optionDisabled, className)}
		>
			{children}
		</Text>
	);
};

/** A muted line under the label. */
const ItemDescription = ({ className, children }: ResponsiveMenuItemDescriptionProps) => (
	<Text className={cn(itemNativeDescription, className)}>{children}</Text>
);

/** The muted note on the right of an item. */
const ItemMeta = ({ className, children }: ResponsiveMenuItemMetaProps) => (
	<Text numberOfLines={1} className={cn(optionNativeMeta, use(ItemToneContext).disabled && optionDisabled, className)}>
		{children}
	</Text>
);

/**
 * One action, a 52 px row announced as a `menuitem`. Pressing it closes the sheet, then runs `onSelect` once. A
 * `disabled` one is not removed from the tree (a screen reader still finds it, with its description), is dimmed and does
 * nothing. Its parts: `Item.Icon`, `Item.Label`, `Item.Description` (under the label) and `Item.Meta`.
 */
const ResponsiveMenuItem = ({
	onSelect,
	tone = 'default',
	disabled = false,
	className,
	children,
	testID,
	accessibilityLabel,
}: ResponsiveMenuItemProps & ResponsiveMenuItemNativeOnlyProps) => {
	const menu = useMenu();
	const rise = useRiseGuard();
	const itemState = useMemo(() => ({ tone, disabled }), [tone, disabled]);
	const parts = Children.toArray(children);
	const of = (...types: unknown[]) => {
		const wanted = new Set(types);
		return parts.filter((part) => isValidElement(part) && wanted.has(part.type));
	};
	const known = new Set<unknown>([ItemIcon, ItemLabel, ItemDescription, ItemMeta]);
	return (
		<Pressable
			testID={testID}
			accessibilityLabel={accessibilityLabel}
			accessibilityRole="menuitem"
			accessibilityState={{ disabled }}
			onPressIn={rise.onPressIn}
			onPress={() => {
				if (!disabled && !rise.ignore()) {
					menu.run(onSelect);
				}
			}}
			className={cn(sheetOptionBox, 'h-auto min-h-13 flex-row py-2', !disabled && 'active:bg-secondary', className)}
		>
			<ItemToneContext value={itemState}>
				{of(ItemIcon)}
				<View className="min-w-0 flex-1">{of(ItemLabel, ItemDescription)}</View>
				{of(ItemMeta)}
				{parts.filter((part) => !isValidElement(part) || !known.has(part.type))}
			</ItemToneContext>
		</Pressable>
	);
};

/** The box of a checkbox item: the library's `Checkbox` edge and fill, and a drawn tick. */
const ItemBox = ({ checked, disabled }: { checked: boolean; disabled: boolean }) => (
	<View
		accessibilityElementsHidden
		importantForAccessibility="no-hide-descendants"
		className={cn(checkbox, checked && 'border-primary bg-primary', disabled && optionDisabled)}
	>
		{checked && <View className={checkboxNativeStroke} />}
	</View>
);

/**
 * A choice that stays open: a 52 px row announced as a checkbox with its state, its box at the end (always drawn). A
 * press calls `onCheckedChange` with the opposite of `checked`; the sheet stays open. A `disabled` one is dimmed, read
 * with its description and does nothing. Parts: `Item.Icon`, `Item.Label`, `Item.Description`, `Item.Meta`.
 */
const ResponsiveMenuCheckboxItem = ({
	checked,
	onCheckedChange,
	disabled = false,
	className,
	children,
	testID,
	accessibilityLabel,
}: ResponsiveMenuCheckboxItemProps & ResponsiveMenuItemNativeOnlyProps) => {
	const rise = useRiseGuard();
	const itemState = useMemo(() => ({ tone: 'default' as const, disabled }), [disabled]);
	const parts = Children.toArray(children);
	const of = (...types: unknown[]) => {
		const wanted = new Set(types);
		return parts.filter((part) => isValidElement(part) && wanted.has(part.type));
	};
	const known = new Set<unknown>([ItemIcon, ItemLabel, ItemDescription, ItemMeta]);
	return (
		<Pressable
			testID={testID}
			accessibilityLabel={accessibilityLabel}
			accessibilityRole="checkbox"
			accessibilityState={{ checked, disabled }}
			onPressIn={rise.onPressIn}
			onPress={() => {
				if (!disabled && !rise.ignore()) {
					onCheckedChange(!checked);
				}
			}}
			className={cn(sheetOptionBox, 'h-auto min-h-13 flex-row py-2', !disabled && 'active:bg-secondary', className)}
		>
			<ItemToneContext value={itemState}>
				{of(ItemIcon)}
				<View className="min-w-0 flex-1">{of(ItemLabel, ItemDescription)}</View>
				{of(ItemMeta)}
				{parts.filter((part) => !isValidElement(part) || !known.has(part.type))}
				<ItemBox checked={checked} disabled={disabled} />
			</ItemToneContext>
		</Pressable>
	);
};

/** The 20 px leading icon; the glyph gets `size-full` and the muted colour (see docs/rules/mobile-native.md « Icons on native »). */
const OptionIcon = ({ className, children }: ResponsiveMenuOptionIconProps) => (
	<View
		accessibilityElementsHidden
		importantForAccessibility="no-hide-descendants"
		className={cn(optionNativeIcon, className)}
	>
		{isValidElement<{ className?: string }>(children)
			? cloneElement(children, { className: cn('size-full text-muted-foreground', children.props.className) })
			: children}
	</View>
);

/** The label: one line, cut with an ellipsis when the row is short. */
const OptionLabel = ({ className, children }: ResponsiveMenuOptionLabelProps) => (
	<Text numberOfLines={1} className={cn(optionNativeLabel, className)}>
		{children}
	</Text>
);

/** The muted note on the right: it never shrinks, the label gives way. */
const OptionMeta = ({ className, children }: ResponsiveMenuOptionMetaProps) => (
	<Text numberOfLines={1} className={cn(optionNativeMeta, className)}>
		{children}
	</Text>
);

/**
 * `ResponsiveMenu` holds the choice; `.Trigger` opens it; `.Content` is the sheet holding `.Title`, `.Subtitle`,
 * `.Heading` (web dropdown only), `.Option` (with `.Icon`, `.Label`, `.Meta`) and `.Separator`.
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

export type { SheetTriggerNativeProps as ResponsiveMenuTriggerProps } from '../sheet/sheet.native';
export type {
	ResponsiveMenuAlign,
	ResponsiveMenuCheckboxItemProps,
	ResponsiveMenuRadioGroupProps,
	ResponsiveMenuContentProps,
	ResponsiveMenuOptionNativeOnlyProps,
	ResponsiveMenuOptionProps,
	ResponsiveMenuActionsProps,
	ResponsiveMenuGroupProps,
	ResponsiveMenuHeadingProps,
	ResponsiveMenuIconSkeletonProps,
	ResponsiveMenuItemDescriptionProps,
	ResponsiveMenuItemIconProps,
	ResponsiveMenuItemLabelProps,
	ResponsiveMenuItemMetaProps,
	ResponsiveMenuItemNativeOnlyProps,
	ResponsiveMenuItemProps,
	ResponsiveMenuMetaSkeletonNativeOnlyProps,
	ResponsiveMenuMetaSkeletonProps,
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
} from './responsive-menu.contract';
