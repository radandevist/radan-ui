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

// React Native Android rebuilds a view's background drawable on every boxShadow change (BackgroundStyleApplicator
// .setBoxShadow), and Android's View.setBackground copies the new drawable's padding onto the view. For a TextInput that
// drawable stacks the EditText theme background, so a focus ring drawn as a boxShadow (`ring-*`) put the theme padding
// back over ours: the start padding went and the text was cut, until the layout insets changed (Fabric sends padding
// only then; issue #150). An outline is not drawn around an EditText either. So a field's boxShadow (its hairline and
// its state rings) lives on a View around the TextInput, where a rebuilt background costs nothing; the TextInput keeps
// no boxShadow, its border and fill colours changing in place.
// ponytail: prefix match on Tailwind names; add a prefix here when an app needs another class on the box.
// The box takes the layout (margins, width, flex, position), the visibility (`hidden`, `invisible`, `opacity-*`: else a
// stray hairline stays) and the shadows / rings; both take the corners and the size (`rounded-*`, `size-*`, `aspect-*`:
// the ring follows the field's shape); the field keeps the rest. Variants come along (`max-md:hidden`), but an app's
// `focus:ring-*` / `focus:shadow-*` lands on the box, a View that never has focus: it is ignored (the library draws the
// focus ring).
const variants = String.raw`^(?:[\w-]+:)*!?`;
const boxOnly = new RegExp(
	variants +
		String.raw`(?:-?(?:m[trblxyse]?|w|min-w|max-w|flex|grow|shrink|basis|self|order|absolute|relative|inset|top|right|bottom|left|start|end|z|shadow|ring|hidden|invisible|visible|opacity)(?:-|$)|\[(?:margin|width|min-width|max-width|flex|align-self|order|position|inset|top|right|bottom|left|z-index|display|opacity|box-shadow)[\w-]*:)`,
);
const both = new RegExp(variants + String.raw`(?:rounded|size|aspect)(?:-|$)`);
/** An app className split for a field drawn as a box around a TextInput: [box classes, field classes] (see above). */
export const fieldClasses = (className = ''): [string, string] => {
	const words = className.split(/\s+/).filter(Boolean);
	return [
		words.filter((word) => boxOnly.test(word) || both.test(word)).join(' '),
		words.filter((word) => !boxOnly.test(word)).join(' '),
	];
};
