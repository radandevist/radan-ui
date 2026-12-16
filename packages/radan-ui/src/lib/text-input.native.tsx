import type { ComponentProps } from 'react';
import { TextInput as Base } from 'react-native';
import { styled } from 'react-native-css/native';

// React Native puts the Android EditText's theme padding back on every edge not set as padding, Left / Right / Start /
// End, Top / Bottom or Horizontal / Vertical (AndroidTextInputComponentDescriptor.h). Tailwind's `px-*` / `py-*` / `ps-*`
// are `paddingInline` / `paddingBlock` / `paddingInlineStart`, which that check does not see: the 4 / 10+ dp theme
// padding came back and cut the text. So every edge is resolved here and given as a physical one (0 when unset).
const LOGICAL = [
	'padding',
	'paddingHorizontal',
	'paddingVertical',
	'paddingInline',
	'paddingInlineStart',
	'paddingInlineEnd',
	'paddingBlock',
	'paddingBlockStart',
	'paddingBlockEnd',
	'paddingStart',
	'paddingEnd',
] as const;
// Most specific first. ponytail: start = left (no RTL in the apps yet); flip start / end here when one ships.
const EDGES = {
	paddingTop: ['paddingTop', 'paddingBlockStart', 'paddingBlock', 'paddingVertical', 'padding'],
	paddingBottom: ['paddingBottom', 'paddingBlockEnd', 'paddingBlock', 'paddingVertical', 'padding'],
	paddingLeft: ['paddingLeft', 'paddingStart', 'paddingInlineStart', 'paddingInline', 'paddingHorizontal', 'padding'],
	paddingRight: ['paddingRight', 'paddingEnd', 'paddingInlineEnd', 'paddingInline', 'paddingHorizontal', 'padding'],
} as const;

type Edge = keyof typeof EDGES;
type Logical = (typeof LOGICAL)[number];
/** A resolved TextInput style: its padding part read here, the rest passed through untouched. */
type FieldStyle = NonNullable<ComponentProps<typeof Base>['style']> & Partial<Record<Edge | Logical, number | string>>;

/** A TextInput style with every padding edge physical: what Android's TextInput counts as set. */
export const physicalPadding = (style: FieldStyle | readonly FieldStyle[] | null | undefined) => {
	const flat: FieldStyle = Object.assign({}, ...[style].flat(Infinity).filter(Boolean));
	const out = { ...flat };
	for (const key of LOGICAL) {
		delete out[key];
	}
	const pick = (edge: Edge) => EDGES[edge].map((key) => flat[key]).find((value) => value !== undefined) ?? 0;
	return {
		...out,
		paddingTop: pick('paddingTop'),
		paddingRight: pick('paddingRight'),
		paddingBottom: pick('paddingBottom'),
		paddingLeft: pick('paddingLeft'),
	};
};

const Physical = ({ style, ...props }: ComponentProps<typeof Base>) => (
	<Base {...props} style={physicalPadding(style)} />
);

/** The library's TextInput: the className resolved as React Native's (text-align as a prop), the padding made physical. */
export const TextInput = styled(Physical, { className: { target: 'style', nativeStyleMapping: { textAlign: true } } });
