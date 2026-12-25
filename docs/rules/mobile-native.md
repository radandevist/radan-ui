# Mobile feels native (HARD)

Below `md`, the UI must feel like a native app, not a website shrunk down — anything that reads as « a website » on a
phone is rejected.

Web scope: these `md` rules describe the web implementation. On native there is no `md` breakpoint — sheets and action
sheets are always used (cross-platform native design, §5).

- **Bottom sheets, not popovers**: no popover or anchored dropdown menu below `md`; every menu or list of choices
  opens as a bottom sheet (popovers and dropdowns from `md` up).
- **No visible ✕** on sheets or the navigation menu: they close by swipe, backdrop or Escape.
- **No bottom navigation bar**: ☰ opens a left drawer; the avatar on the right groups account, language, theme and
  sign-out.
- **Page state lives in the URL** (tab, filters, open item, drawer flags…) and survives navigation links — reload and
  Back restore the same view.
- **Animations are progressive and scrubbed** with the gesture: no jump, no waiting for the end of a swipe.
- **Targets clear 44px** for controls and rows; fields in a sheet are 44px tall with stacked actions.
- **A detail page's back arrow replaces the menu button**, never both side by side (see
  [native-navigation.md](./native-navigation.md)).
- **Page changes are screen changes** of the whole viewport: [native-navigation.md](./native-navigation.md).
- Tablet and desktop (from `md`) keep dropdown menus, side panels and drawers.


Related: [forms-in-drawer.md](./forms-in-drawer.md), [motion.md](./motion.md).

## Native styling pitfalls (react-native-css)

Measured in `apps/expo-consumer`'s Jest suite; each has a test there.

- **Line height in px.** A spacing-based `leading-<n>` (`leading-5`) is multiplied by the font size on native (15 px text
  gets a 300 px line). Text-size tokens (`text-xs`, `text-sm`, `text-base`) carry correct line heights; any other line
  height on a native Text is written `leading-[20px]`.
- **A ring on a View passes to the shadows inside it.** Tailwind's `--tw-ring-*` variables do not inherit on the web;
  react-native-css hands them to the children, so a child with a `shadow-*` gets the parent's ring the next time its own
  style changes (a press, a disabled state; #155). Give such a child `ring-0`.
- **No inheritance from a View**, with one exception that hurts: a `leading-<n>` on a View sets `--tw-leading`, which
  every Text below inherits; a bare `text-xs` there gets `--tw-leading` × its font size (240 px). Font size, line
  height and colour go on each `Text`, never on the View around it, and a container View carries no type classes.
- **Alpha colours** (Tailwind's `color-mix(…, transparent)` with one weight) paint nothing on a device: react-native-css
  drops the colour once Metro's JSON hand-off turns the missing weight into `null` (Jest's `registerCSS` hides it).
  `theme.native.css` re-emits them with both weights. Covered: `bg-`, `text-`, `border-`, `border-x/y/t/r/b/l-`,
  `outline-`, `fill-`, `stroke-`, `shadow-`, `ring-`, `inset-ring-`, `inset-shadow-`, `ring-offset-` colours with `/10`,
  `/12.5`, `/[0.35]`, `/[35%]`.
  Not covered: `/(--var)`, `bg-current/*` (no `currentColor` on native: give the tone's class), `border-s/e-*/NN`
  (use `border-l/r`), `divide-*` (no child selectors). `apps/expo-consumer/__tests__/metro-alpha-colors.test.tsx`
  checks each form through the JSON round trip.
- **TextInput padding on Android.** Edges given as `padding-inline` / `padding-block` (`px-*`, `py-*`) are not seen by
  Android, which puts the EditText theme padding back and cuts the text: the library's fields go through
  `lib/text-input.native.tsx`, which makes every edge physical.
- **No `shadow-*` / `ring-*` on a TextInput.** On Android every boxShadow change rebuilds the view's background
  drawable, and Android copies that drawable's padding (the EditText theme's) onto the view; Fabric sends our padding
  again only when the layout insets change, so after a focus the text lost its start padding and was cut (#150). An
  outline is not drawn around an EditText either. A field is a box (a View: layout, hairline, rings) around the
  TextInput (`fieldClasses` in `lib/text-input.native.tsx` splits an app className between them). Layout, visibility
  (`hidden`, `invisible`, `opacity-*`), `shadow-*` and `ring-*` go to the box; `rounded-*`, `size-*` and `aspect-*` go to
  both; the rest stays on the TextInput. An app's `focus:ring-*` lands on the box, which never has focus: it is ignored.
- **No child selectors.** `*:`, `divide-y`, `space-y-*`, `not-first:` resolve to nothing: give each child its classes
  (through context) or draw the hairline as a View.
- **Nothing for** `truncate`, `whitespace-nowrap`, `text-pretty`, `tabular-nums`: use `numberOfLines={1}`, and
  `style={{ fontVariant: ['tabular-nums'] }}` for figures.
- **`flex` is a column**: add `flex-row` for a row.
- **Supported**: `focus:` (on TextInput), `placeholder:` (placeholderTextColor), `empty:`, `ring-*` (boxShadow),
  `text-[var(--…)]`, `animate-none`.

### Icons on native

A slot that sizes and colours its glyph (`DataRow.Icon`, `Callout.Icon`) passes `className` (`size-full` + its colour)
to the glyph element: the web gets the same through CSS (`currentColor`, `[&_svg]:size-full`). An svg icon
(lucide-react-native, react-native-svg) takes `color` / `width` / `height` props, not a className: wrap it once in the
app with NativeWind's `styled` so the slot's classes reach it.

```tsx
import { styled } from 'nativewind';
import { TriangleAlert } from 'lucide-react-native';

const WarningIcon = styled(TriangleAlert, {
	className: { target: false, nativeStyleMapping: { color: 'color', width: 'width', height: 'height' } },
});

<Callout tone="warning">
	<Callout.Icon label="Attention">
		<WarningIcon />
	</Callout.Icon>
	<Callout.Text>…</Callout.Text>
</Callout>;
```

Without the wrapper, pass the props yourself (`<TriangleAlert size={20} color={…} />`).
