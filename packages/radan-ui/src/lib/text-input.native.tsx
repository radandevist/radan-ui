import type { ComponentProps, ComponentType } from 'react';
import { StyleSheet, TextInput as Base } from 'react-native';
import { styled } from 'react-native-css/native';

// React Native puts the Android EditText's theme padding back on every edge not set as padding, Left / Right / Start /
// End, Top / Bottom or Horizontal / Vertical (AndroidTextInputComponentDescriptor.h). Tailwind's `px-*` / `py-*` / `ps-*`
// are `paddingInline` / `paddingBlock` / `paddingInlineStart`, which that check does not see: the 4 / 10+ dp theme
// padding came back and cut the text. So every edge is resolved here and given as a physical one (0 when unset).
// ponytail: start = left (no RTL in the apps yet); flip start / end here when one ships.
/** A TextInput style with every padding edge physical (most specific first; 0 when unset): what Android counts as set. */
export const physicalPadding = (style: ComponentProps<typeof Base>['style']) => {
	const {
		padding,
		paddingHorizontal,
		paddingVertical,
		paddingInline,
		paddingInlineStart,
		paddingInlineEnd,
		paddingBlock,
		paddingBlockStart,
		paddingBlockEnd,
		paddingStart,
		paddingEnd,
		paddingTop,
		paddingRight,
		paddingBottom,
		paddingLeft,
		...rest
	} = StyleSheet.flatten(style) ?? {};
	return {
		...rest,
		paddingTop: paddingTop ?? paddingBlockStart ?? paddingBlock ?? paddingVertical ?? padding ?? 0,
		paddingBottom: paddingBottom ?? paddingBlockEnd ?? paddingBlock ?? paddingVertical ?? padding ?? 0,
		paddingLeft:
			paddingLeft ?? paddingStart ?? paddingInlineStart ?? paddingInline ?? paddingHorizontal ?? padding ?? 0,
		paddingRight: paddingRight ?? paddingEnd ?? paddingInlineEnd ?? paddingInline ?? paddingHorizontal ?? padding ?? 0,
	};
};

const Physical = ({ style, ...props }: ComponentProps<typeof Base>) => (
	<Base {...props} style={physicalPadding(style)} />
);

/** The library's TextInput: the className resolved as React Native's (text-align as a prop), the padding made physical. */
type Mapping = { className: { target: 'style'; nativeStyleMapping: { textAlign: true } } };
// react-native-css' own `styled` signature (its className → props mapping over React Native's style unions) is too deep
// for tsc ("union type too complex") when called: it is used through this plainer, compatible signature.
const wrap: <P extends object>(component: ComponentType<P>, mapping: Mapping) => ComponentType<P> = styled;
export const TextInput = wrap(Physical, { className: { target: 'style', nativeStyleMapping: { textAlign: true } } });
