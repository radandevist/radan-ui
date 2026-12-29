/* oxlint-disable react-doctor/no-multi-component-file -- compound component: its parts live beside the root (docs/rules/composition.md) */
import { Children, cloneElement, isValidElement, useState, type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

import { cn } from '../../lib/cn';
import { Sheet, type SheetTriggerNativeProps } from '../sheet/sheet.native';
import { MenuContext, useMenu } from './responsive-menu.context';
import type {
	ResponsiveMenuContentProps,
	ResponsiveMenuHeadingProps,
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
	value,
	onChange,
	allowCurrent = false,
	align = 'start',
	children,
}: ResponsiveMenuProps) => {
	const [open, setOpen] = useState(false);
	return (
		<MenuContext
			value={{
				mode: 'sheet',
				value,
				// Choosing the option already chosen changes nothing, unless `allowCurrent`: it only closes the menu.
				pick: (next) => {
					if (allowCurrent || next !== value) {
						onChange(next);
					}
					setOpen(false);
				},
				close: () => setOpen(false),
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

/**
 * The sheet: the title and the subtitle in the sheet's fixed header (out of the scroll, a drag zone), then the options announced as a menu named `title` (the header lines
 * are not menu items, so they stay out of the menu's container).
 */
const isHead = (part: ReactNode) =>
	isValidElement(part) && (part.type === ResponsiveMenuTitle || part.type === ResponsiveMenuSubtitle);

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
	Separator: ResponsiveMenuSeparator,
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
	ResponsiveMenuHeadingProps,
	ResponsiveMenuIconSkeletonProps,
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
