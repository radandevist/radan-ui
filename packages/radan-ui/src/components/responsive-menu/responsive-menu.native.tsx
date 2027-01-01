import {
	Children,
	cloneElement,
	createContext,
	isValidElement,
	use,
	useEffect,
	useMemo,
	useRef,
	useState,
	type ReactNode,
} from 'react';
import { Pressable, Text, View } from 'react-native';

import { cn } from '../../lib/cn';
import { Sheet, type SheetTriggerNativeProps } from '../sheet/sheet.native';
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
} from './responsive-menu.skeleton.native';
import {
	itemNativeDescription,
	optionDisabled,
	optionNativeCheck,
	optionNativeCheckStroke,
	optionNativeIcon,
	optionNativeLabel,
	optionNativeMeta,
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
}: ResponsiveMenuProps) => {
	const [open, setOpen] = useState(false);
	// What an `Item` asked to run once the sheet is closed: a second modal cannot rise while the first one leaves.
	const pending = useRef<(() => void) | null>(null);
	useEffect(() => {
		if (open || !pending.current) {
			return;
		}
		const timer = setTimeout(() => {
			const action = pending.current;
			pending.current = null;
			action?.();
		}, 350);
		return () => clearTimeout(timer);
	}, [open]);
	return (
		<MenuContext
			value={{
				mode: 'sheet',
				value,
				// Choosing the option already chosen changes nothing, unless `allowCurrent`: it only closes the menu.
				pick: (next) => {
					if (onChange && (allowCurrent || next !== value)) {
						onChange(next);
					}
					setOpen(false);
				},
				close: () => setOpen(false),
				run: (action) => {
					pending.current = action ?? null;
					setOpen(false);
				},
				align,
			}}
		>
			<Sheet open={open} onOpenChange={setOpen}>
				{children}
			</Sheet>
		</MenuContext>
	);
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

/** The dropdown's head line: the sheet has its `Title` instead, so nothing is drawn on native (as in the web's sheet). */
const ResponsiveMenuHeading = (_props: ResponsiveMenuHeadingProps) => null;

/** Items that belong together: a plain wrapper, the sheet names nothing (the web's group is for its dropdown `Heading`). */
const ResponsiveMenuGroup = ({ className, children }: ResponsiveMenuGroupProps) => (
	<View className={className}>{children}</View>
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
const ResponsiveMenuOption = ({ value, disabled = false, className, children }: ResponsiveMenuOptionProps) => {
	const menu = useMenu();
	const checked = value === menu.value;
	return (
		<Pressable
			accessibilityRole="menuitem"
			accessibilityState={{ selected: checked, disabled }}
			disabled={disabled}
			onPress={() => menu.pick(value)}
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
			className={cn(optionNativeIcon, 'me-3.5', disabled && optionDisabled, className)}
		>
			{isValidElement<{ className?: string }>(children)
				? cloneElement(children, {
						className: cn('size-full', danger ? 'text-destructive' : 'text-muted-foreground', children.props.className),
					})
				: children}
		</View>
	);
};

/** The label of an item: one line, cut with an ellipsis; destructive in a `danger` item. */
const ItemLabel = ({ className, children }: ResponsiveMenuItemLabelProps) => {
	const { tone, disabled } = use(ItemToneContext);
	return (
		<Text
			numberOfLines={1}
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
}: ResponsiveMenuItemProps) => {
	const menu = useMenu();
	const itemState = useMemo(() => ({ tone, disabled }), [tone, disabled]);
	const parts = Children.toArray(children);
	const of = (...types: unknown[]) => {
		const wanted = new Set(types);
		return parts.filter((part) => isValidElement(part) && wanted.has(part.type));
	};
	return (
		<Pressable
			accessibilityRole="menuitem"
			accessibilityState={{ disabled }}
			onPress={() => {
				if (!disabled) {
					menu.run(onSelect);
				}
			}}
			className={cn(sheetOptionBox, 'h-auto min-h-13 flex-row py-2 active:bg-secondary', className)}
		>
			<ItemToneContext value={itemState}>
				{of(ItemIcon)}
				<View className="min-w-0 flex-1">{of(ItemLabel, ItemDescription)}</View>
				{of(ItemMeta)}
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
	ResponsiveMenuContentProps,
	ResponsiveMenuOptionProps,
	ResponsiveMenuGroupProps,
	ResponsiveMenuHeadingProps,
	ResponsiveMenuIconSkeletonProps,
	ResponsiveMenuItemDescriptionProps,
	ResponsiveMenuItemIconProps,
	ResponsiveMenuItemLabelProps,
	ResponsiveMenuItemMetaProps,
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
