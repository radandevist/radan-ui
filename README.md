# radan-ui

Theme, React components and lint rules shared by Radan's apps — one visual language, described once.

[![CI](https://github.com/radandevist/radan-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/radandevist/radan-ui/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/@radandevist/radan-ui.svg)](https://www.npmjs.com/package/@radandevist/radan-ui)

> **Status: published on npm, `0.x`.** The current version is on the npm badge above; before `1.0` a minor release may
> change the API (see `packages/radan-ui/CHANGELOG.md`). `Button` is shipped; phase 2 continues the component set.

## What it ships

- **Theme** — the tokens, `generateThemeCss({ prefix })`, `theme.css` and `theme.native.css` (follows the system
  dark mode), and the `radan-ui theme [--prefix <p>] [--native]` CLI.
- **Components** — `Button`, `Card` and the skeleton bones (`Bone`, `BoneLine`, `BonePill`, `BoneText`, `BoneRegion`; web and React Native, one `@radandevist/radan-ui/<name>` entry each), `Toast` and `PageBack`, and `Input` (web only for now); phase 2 adds the rest of the set.
- **React Native / Expo** — `withRadanUi` for `metro.config.js`.
- **Lint** — the shared `oxlint.json` / `oxfmt.json` configs and the `house` and `anti-slop` OxLint plugins.
- **Docs** — the site <https://radandevist.github.io/radan-ui/>, rebuilt on each push to `main` (`apps/docs/`); and, shipped
  inside the package, `docs/DESIGN.md` (the visual language) and `docs/rules/` (the binding front-end rules).

Licensed under Apache-2.0. See `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md` and `SECURITY.md` before opening a PR or a
vulnerability report.

## Usage

### Install

```sh
npm i @radandevist/radan-ui
pnpm add @radandevist/radan-ui
yarn add @radandevist/radan-ui
bun add @radandevist/radan-ui
```

The package is ESM, needs Node 22 or newer, and installs with npm, pnpm, yarn (node-modules and pnp) or bun alike —
CI installs the packed tarball with all of them. Only this repository uses pnpm as its package manager.

Component peers are optional, so install the ones for your platform. Web (the components use Base UI):

```sh
pnpm add @base-ui/react   # and sonner, for Toast
```

React Native / Expo (NativeWind v5, plus the `@rn-primitives/*` packages of the components you use; `slot` and
`portal` are shared by most):

```sh
pnpm add nativewind react-native-css @rn-primitives/slot @rn-primitives/portal
```

### Theme

Import the theme right after Tailwind, then add `.dark` on `<html>` for dark mode:

```css
@import 'tailwindcss';
@import '@radandevist/radan-ui/theme.css';

@custom-variant dark (&:is(.dark *));
```

```html
<html class="dark">
	<!-- … -->
</html>
```

The theme defines three layers of CSS variables, all prefixed `--radan-ui-*`: raw palette colours, semantic colours
(`--radan-ui-background`, `--radan-ui-primary`, …) and component knobs (`--radan-ui-card-radius`, …). Tailwind
utilities such as `bg-background`, `bg-primary`, `rounded-card` and `shadow-raised-control` read them through
`@theme inline`, so components never spell the prefix.

### Custom prefix

Generate the same theme under another prefix — lowercase letters, digits and dashes, starting with a letter:

```sh
npx @radandevist/radan-ui theme --prefix acme > src/styles/ui-theme.css
```

`npx` needs the scoped package name, otherwise it resolves an unrelated unscoped package. Import the generated file
instead of `theme.css`; Tailwind utility names stay the same. The CLI is `radan-ui theme [--prefix <prefix>]
[--native]`; `--native` adds the system dark-mode block (see React Native / Expo below). The same generator is
available in JavaScript as `generateThemeCss({ prefix, native })`.

### Overrides

Redefine any variable after the import: a whole layer for a project, or one knob for one surface.

```css
@import '@radandevist/radan-ui/theme.css';

:root {
	--radan-ui-card-radius: 16px;
	--radan-ui-primary: #ff6b00;
}

.my-card {
	--radan-ui-card-radius: 4px;
}
```

An override is a named, documented exception, never a per-page variant — consistency is the point of the library.

### Components

```tsx
import { Button } from '@radandevist/radan-ui/button';

<Button variant="outline" size="sm" loading={saving} onPress={save}>
	Save
</Button>
```

The same import resolves to the web build (a `<button>`) or, under the `react-native` condition, to the native build.
Props are identical on both: `variant` (`default` | `outline` | `secondary` | `ghost` | `destructive` | `link`),
`size` (`default` | `xs` | `sm` | `lg` | `icon` | `icon-xs` | `icon-sm` | `icon-lg`), `disabled`, `loading`, `onPress`, `className` (the button itself),
`labelClassName` (the label: on native `Text` does not inherit colour, so text utilities go here), `accessibilityLabel`
(the accessible name, needed for `size="icon"`) and `children`. `Button.Skeleton` (`size`, `className`) is its silhouette. On the web `onPress` is wired to the button's `onClick`. Tailwind skips
`node_modules`, so add a `@source` next to the theme import; the path is relative to that stylesheet (here
`src/styles/app.css`):

```css
@source '../../node_modules/@radandevist/radan-ui/dist/web';
```

#### Input (web)

```tsx
import { Input } from '@radandevist/radan-ui/input';

<Input type="email" accessibilityLabel="Email" invalid={bad} aria-describedby="email-error" onValueChange={setEmail} />
```

A single-line field, controlled (`value` + `onValueChange`, which gets the text, not the event) or not (`defaultValue`).
`type` is `text` | `email` | `password` | `search` | `tel` | `url` | `number`; `invalid` sets `aria-invalid` and the
destructive border and ring. Every other native `<input>` and ARIA prop passes through (`ref`, `id`, `name`,
`aria-describedby`, `required`, `onBlur`, ...); `accessibilityLabel` is a shorthand for `aria-label` when no `<label>`
points at it. Text is 16 px below `md` (iOS does not zoom), 14 px from `md`. `Input.Skeleton` (`className`) is its silhouette. Web only for now: [#58](https://github.com/radandevist/radan-ui/issues/58).

#### Stepper

`Stepper.Decrement` / `Stepper.Increment` step once on a tap. Holding one repeats: the first step is at the press, the
repeat starts after 400 ms and speeds up (every 150 ms, then 100, 60, and 40 ms after about 2 s), so 1 to 50 takes about
3 s. It stops on release, on leaving or cancelling the press (a scroll on native), on blur, at the bound and when the
Stepper is disabled. Each repeat is one `onValueChange`: a hold fires many changes, so an app that saves on each change
should debounce. A pointer press at a bound never focuses the value (no phone keyboard); only a key press hands its
focus to it. Keyboard key-repeat and the screen reader's increment / decrement actions are unchanged.

#### Card and skeletons

Every component carries its own skeleton as a static member, and the generic bones are components imported one by one
(no root `Skeleton` object, so a bundler only ships what you import).

```tsx
import { BoneLine } from '@radandevist/radan-ui/bone-line';
import { BonePill } from '@radandevist/radan-ui/bone-pill';
import { BoneText } from '@radandevist/radan-ui/bone-text';
import { Card } from '@radandevist/radan-ui/card';

<Card>
	<Card.Header>
		<Card.Header.Heading>
			<Card.Header.Icon><IconTruck /></Card.Header.Icon>
			<Card.Header.Label>Transport modes</Card.Header.Label>
		</Card.Header.Heading>
		<Pill>2 to confirm</Pill>
	</Card.Header>
	<Card.Body>…</Card.Body>
</Card>

<Card.Skeleton>
	<Card.Header.Skeleton>
		<Card.Header.Heading.Skeleton>
			<Card.Header.Icon.Skeleton />
			<Card.Header.Label.Skeleton width="w-24" />
		</Card.Header.Heading.Skeleton>
		<BonePill width="w-14" />
	</Card.Header.Skeleton>
	<Card.Body.Skeleton>
		<BoneText lines={2} size="xs" />
	</Card.Body.Skeleton>
</Card.Skeleton>
```

`Card` is ShopKartOS's double-wall card: a `bg-card` frame (4 px inset, ring) holding the header row (an icon and a
label in 12 px capitals at the left, anything else you put after the heading at the right), and a bordered
`bg-background` panel (`Card.Body`, `rounded-card-body`) holding the content. `Card.Header.Label` is a `span`; on web `render={<h2 />}` (Base UI's `render`, as on `Button`) makes it a real heading with the same look, on native `accessibilityRole="header"` announces it as one. On native an icon takes its own colour (a `View` does not pass one down).

One bone per real element (`docs/rules/skeletons.md`). `Card.Skeleton` and `BoneRegion` are regions: `aria-busy` plus a
visually hidden "Loading…" status (`label` translates it; a region nested in another adds none), bones are hidden from
assistive tech. Component skeletons: `Button.Skeleton`, `Input.Skeleton`, `Toast.Skeleton`, `PageBack.Skeleton`,
`Card.Skeleton`, `Card.Header.Skeleton` (with `.Heading`, `.Icon`, `.Label` skeletons), `Card.Body.Skeleton`. Generic bones: `BoneLine` (`size` `xs` | `sm` | `md` | `lg`,
`width` a Tailwind width class), `BonePill` (`width`), `BoneText` (`lines`, `size`), `BoneRegion` (`label`) and `Bone` for
any other shape (`className`: size and radius); every one takes `className`. The bone is `bg-foreground/10` plus one
pulse, fixed in the library.

#### Page transitions (web)

Native-feeling screen changes below `md` (iPhone cover, Material 3 shared axis, fade) on the browser's View Transitions
API, plus the back arrow that goes with them (`docs/rules/native-navigation.md`). Router-agnostic: the library marks the
direction and ships the CSS; your router only tells it where a navigation comes from and goes to.

```css
@import '@radandevist/radan-ui/page-transition.css';
```

```tsx
import { PageBack, goBack, installPageTransitions } from '@radandevist/radan-ui/page-transition';

installPageTransitions(); // once, at client boot

<PageBack label={t('back')} onBack={() => goBack({ canGoBack, back: () => history.back(), toParent: () => navigate('/') })} />;
```

- `beginPageTransition(from, to, isTopLevel?)` takes two `Place`s (`{ path, index, overlay, screen? }`: `index` is the
  app's own history position, `overlay` whether a full-screen sheet is open, `screen` an opaque label for « same
  pathname, another phone screen », e.g. `section=ai` for a `?section=` that opens a screen of its own) and returns `'push' | 'back' | 'fade'` or `undefined`.
  When a transition will play it sets `data-page-transition` (`ios` | `material`) and `data-page-direction` on `<html>`,
  which the CSS reads, and removes them when the transition settles. Nothing plays with style `none`, from `md`, with
  reduced motion, or without the API; between two top-level pages Material fades through and iPhone is instant.
  `isTopLevel` receives the whole place (`({ path, screen }) => boolean`); the default is « at most one path segment and
  no screen ». `directionOf`, `transitionFor`, `platformStyle`, `isIOS` are the pieces.
- The device's style (`auto` | `ios` | `material` | `none`) lives under `radan-ui:page-transition`:
  `readStyle`, `writeStyle`, `subscribeStyle`, `TRANSITION_STYLES` (the settings screen and its labels stay in the app).
  `writeStyle` also writes `<html data-motion>` (`ios` | `material` | `none`, `auto` resolved by the platform, reduced
  motion resolved to `none`), the one attribute every surface reads to decide how it moves. Put `<MotionScript nonce={…} />`
  in the document head (and `suppressHydrationWarning` on `<html>`): it sets the attribute before the first paint and
  again after a document swap. `installPageTransitions()` keeps it right across tabs and with the OS setting.
- `PageBack` (`label`, `onBack`, `className`, optional icon as children) ignores a second tap within 800 ms
  (`createTapGuard`) and swallows a rejected navigation; it carries `data-page-back` so your header can swap its menu
  button for it. `goBack` goes back in history when the app has an earlier entry, else replaces with the parent; it is
  synchronous (the parent navigation's promise is handed back, not awaited).
  `PageBack.Skeleton` is its silhouette.
- Native: `PageBack` (the Android back button calls the current screen's arrow's `onBack`), the direction helpers, the
  style names and `STORAGE_KEY` (the app stores the setting), `resolveTransitionStyle` (`auto` by `Platform.OS`),
  `useIsCurrentScreen` and `<PageStack screen={key} direction={dir} transitionStyle={style}>`: the same iPhone /
  Material motion with Animated for an app that keeps its own navigation (no navigation dependency). The stack keeps
  the last 5 screens mounted (hidden, inert), so a back reveals the earlier screen with its real content, its scroll
  and its state; the screen gone back from is dropped after its exit. A back during a push plays the push back from
  where it is. Every change dismisses the keyboard; a `Sheet` of a screen that is not current hides at once, on the
  push's first frame, with no exit animation, and comes back still open on the back; its contents remount there
  (uncontrolled field text and its inner scroll start fresh). Reduced motion swaps at once.

TanStack Router adapter, `@radandevist/radan-ui/page-transition-tanstack-router` (web only; `@tanstack/react-router` is an
optional peer, `>=1.170.45 <1.171.0`, tested on the exact 1.170.45):

```ts
import { createPageTransitions } from '@radandevist/radan-ui/page-transition-tanstack-router';

// Once, at module level: stateless until `install`.
const pageTransitions = createPageTransitions({ screenParams: ['section'], overlay: (search) => search.notifications === 1 });

export const getRouter = () => {
	const router = createRouter({ routeTree, ...pageTransitions.routerOptions /* , … */ });
	pageTransitions.install(router); // browser only, idempotent per router, returns what undoes it
	return router;
};
```

- `routerOptions` is `{ defaultViewTransition, defaultPendingMs: 0, defaultPendingMinMs: 300 }`: the three travel together
  (read when `createRouter` runs, never at module load). `install` adds one transition per navigation (the skeleton's swap
  is the navigation's transition; the router's own pending offer and the commit after it are plain updates **once that swap
  has already played it** — otherwise the router's pending offer plays the navigation's transition), the skeleton
  from the click below `md`, and the
  rule that a deferred skeleton is never painted once its page committed or a newer navigation took over. State is per
  router. Options: `isTopLevel` (default `defaultIsTopLevel`), `screenParams` (search params that make one pathname
  several phone screens), `overlay` (whether a search has a full-screen sheet open).
- `health()` says whether the router's private shape (the early skeleton reads `_tx` and `stores`) still matches:
  `earlyOffer` is `untested` | `ok` | `no-pending-component` (legitimate: no route has a `pendingComponent`) |
  `shape-mismatch` (+ `reason`, warned once in development). It is also on `window.__radanUiPageTransitions` so a tool can read it.
- `shownPath(state)` / `useShownPath()`: the path of the page on screen, never the navigation's target (the header must
  follow the page, not the location). `useGoBack(fallback)`: the back arrow's handler (`goBack` fed by `useCanGoBack`,
  `router.history.back` and `navigate({ to: fallback, replace: true })`). `usePageTitle(title)`: publishes the page's own
  title to the phone top bar under the shown path.

```tsx
const back = useGoBack('/');
<PageBack label={t('back')} onBack={back} />;
```

#### Phone top bar (web)

`@radandevist/radan-ui/phone-top-bar`: ShopKartOS's phone header, as a compound. Below `md` it is two layers (a backdrop
carrying the background and the scrolled border, and the buttons above it); the app keeps its own controls in the same
header from `md`. Define `--header-title-width` (the room the title has below `md`, e.g. `calc(100vw - 184px)`).

```tsx
const back = useGoBack('/'); // a page that goes back
const path = useShownPath();

<PageTitleProvider>
	<PhoneTopBar>
		<PhoneTopBar.Menu label={t('open-navigation')} onPress={openDrawer} expanded={drawerOpen} />
		<PhoneTopBar.Back label={t('back')} onBack={back} /> {/* where the page declares a back: the menu hides */}
		<PhoneTopBar.Title path={path} fallback={serverTitle} pageName={sectionName} />
		<PhoneTopBar.Actions>{/* the app's right-hand controls; a page fills the slot before them with <PhoneTopBar.Action> */}</PhoneTopBar.Actions>
	</PhoneTopBar>
</PageTitleProvider>
```

`PhoneTopBar.Menu` and `.Back` take an icon as children (the defaults are Tabler's `align-left` and `arrow-left` as inline
SVG). The title is the one the page published (`usePageTitle`, from the router adapter) for the path on screen, the
`fallback` until then. One bar per document. Native: the same parts, the bar under the status bar (the safe area's
inset), the back arrow in the menu button's place, `pageName` not drawn (no `md`), and `scrolled` (native only) for the
hairline: pass `isScrolledPast(y, HEADER_BORDER_THRESHOLD)` from the screen's `onScroll`.

#### AppShell (web)

`@radandevist/radan-ui/app-shell`: the frame around every page, as a compound: `Rail`, `Panel`, `Body`, `TopBar`, `PanelToggle`
and `Main`, with a skeleton of the same boxes for each part, and `Drawer`, the phone menu: the same rail and panel in a drawer on
the left that follows the finger (an edge swipe opens it; it never writes to the history). `panelOpen` is controlled, links come through `render`. What is
fixed and what your app keeps: `docs/rules/app-shell.md`. Props and example:
[the docs page](https://radandevist.github.io/radan-ui/components/app-shell).

#### QA tools (Node only)

`@radandevist/radan-ui/qa` has `runNavStress` (fast taps under delayed loaders and a throttled CPU, then "no skeleton, no pending match, no marks left at rest") and `runTransitionWalk` (per navigation kind: `startViewTransition` count, direction, style, so a refactor that must not change behaviour can be proved by a byte-identical diff). `tableScrollProblems(page)` checks, in a Playwright test of the app, that the page scrolls and never the table (`docs/rules/table-scroll.md`), and `panelLinkProblems(page, menuButton)` that every link of the `AppShell` panel can be reached at 1440, 820 and 390 px (`docs/rules/app-shell.md`). For the first two, the app keeps a ~25-line script; `playwright-core` (`>=1.60`) is an optional peer, types only. See `docs/guides/nav-stress.md`.

#### Sheet

A bottom sheet on both platforms. Put the title row and the description in `Sheet.Header`. It stays on top while the
rest of `Content` scrolls (web: sticky; native: drawn above the scroll view, next to the handle). A pull down anywhere
in it closes the sheet, and a `Sheet.Close` inside keeps its tap. `ResponsiveMenu` puts its `Title` / `Subtitle`
there itself.

Make the header a **direct child** of `Sheet.Content`. On native, a header nested deeper stays where it is and scrolls,
with a dev warning; so does a second direct header. The fill is the `--sheet-surface` variable (web): set it on
`Sheet.Content` to change the sheet's surface and its header's. A provider the header's content needs (a form context)
wraps the whole `Sheet`.

Layers (web): the sheet and its backdrop sit at `z-index: 50`, the `ResponsiveMenu` dropdown too. If your app has a
higher surface that opens them (a drawer at 80), raise them once, on `:root`: they are portaled to the body.
The dropdown follows `--sheet-layer`, so a menu in a sheet stays above it. Set `--menu-layer` only to put it higher.

```css
:root {
	--sheet-layer: 90; /* Sheet, its backdrop, and ResponsiveMenu */
}
```

```tsx
<Sheet open={open} onOpenChange={setOpen}>
	<Sheet.Trigger render={<Button />}>Filters</Sheet.Trigger>
	<Sheet.Content title="Filters">
		<Sheet.Header>
			<div className="flex items-center justify-between pr-2">
				<Sheet.Title />
				<Sheet.Close label="Close" />
			</div>
			<Sheet.Description>Narrow the list.</Sheet.Description>
		</Sheet.Header>
		{/* the body: scrolls */}
	</Sheet.Content>
</Sheet>
```

#### Toast

```tsx
import { toast, Toaster } from '@radandevist/radan-ui/toast';

// once, near the root: the words come from your i18n, the library has none
<Toaster
	theme={dark ? 'dark' : 'light'}
	containerAriaLabel={t('toast.region')}
	now={t('toast.now')}
	labels={{
		default: t('toast.default'),
		success: t('toast.success'), // « TERMINÉ » in a French app
		error: t('toast.error'),
		warning: t('toast.warning'),
		info: t('toast.info'),
		loading: t('toast.loading'),
	}}
/>;

toast.success('Order saved');
toast.info('Notification dismissed', { action: { label: 'Undo', onClick: undo }, duration: 5000 });
```

Web only for now (native: [#47](https://github.com/radandevist/radan-ui/issues/47)). `toast` is [sonner](https://sonner.emilkowal.ski/)'s,
re-exported, so ids, actions, `toast.promise` and `toast.dismiss` work as documented there; `sonner` is an optional peer
dependency (`pnpm add sonner`). `Toaster` requires `labels` (the small uppercase word over the title, per type) and `containerAriaLabel` (the accessible
name of the notifications region, in your language; sonner appends its hotkey hint). It also takes `now` (the time at the
card's top right) and `theme` (the app's theme, never the OS's); every other sonner `<Toaster>` prop passes through
(`duration`, `dir`, `hotkey`, `position`, `offset`, `expand`, `visibleToasts`, `className`, …) except `closeButton`, `icons`,
`style` and `toastOptions`, which the card owns: there is no visible ✕, a toast closes by timeout, swipe or its action.
The card is a raised rounded surface with a tinted 40 px icon tile (the tone is on the icon alone), the label, a bold
title, an optional description and a neutral action chip. Below `md` it slides down over the header like an Android
notification (top-center, under the status area); from `md` it sits bottom-right. `Toast.Skeleton` (`label`, `className`) is the card's shape.
Like `Button`, add the `@source` for `dist/web`.

### React Native / Expo

Same tokens, NativeWind v5 (peer dependencies: `nativewind`, `react-native`, `react-native-css`). Import the **native**
theme: it is `theme.css` plus a `@media (prefers-color-scheme: dark)` block, so the app follows the system theme
(`theme.css` stays light with `.dark` for dark, for the web). Point `@source` at the native build (relative to the stylesheet; for a `global.css` at the project root it is `./node_modules/…`):

```css
@import 'tailwindcss/theme.css' layer(theme);
@import 'tailwindcss/preflight.css' layer(base);
@import 'tailwindcss/utilities.css';
@import 'nativewind/theme';
@import '@radandevist/radan-ui/theme.native.css';

@source './node_modules/@radandevist/radan-ui/dist/native';
```

```js
// metro.config.js
const { getDefaultConfig } = require('expo/metro-config');
const { withRadanUi } = require('@radandevist/radan-ui/metro');

module.exports = withRadanUi(getDefaultConfig(__dirname));
```

`withRadanUi(config, options?)` is `withNativewind(config, { inlineVariables: false, inlineRem: 16, ...options })`: the
first keeps every `--radan-ui-*` variable overridable at runtime, the second makes `rem` 16px like the web.

### Lint

A consuming app gets the shared rules — including the generic `house` plugin and the `anti-slop` plugin (15 rules that
reject low-evidence patterns: `as unknown as`, `unknown` parameters/returns, runtime `typeof`, module mocking, …), both
shipped pre-bundled as plain JS — by extending the installed config. OxLint treats `extends` entries as filesystem
paths (not package specifiers) and
resolves the plugin path relative to the shared file, so point it at the installed file and do not list `jsPlugins`
yourself:

```json
{
	"extends": ["./node_modules/@radandevist/radan-ui/lint/oxlint.json"]
}
```

The `house` plugin includes `house/no-boolean-prop-soup`, the lint side of the composition rule (warns on `hasX` / `showY`
boolean part-toggle props; [rule page](docs/rules/no-boolean-prop-soup.md)).

#### Adding your own plugins and rules

Keep the `extends` above and add your own `jsPlugins` and `rules` next to it: OxLint merges them with the shared ones, so
the app keeps `house/*` and `anti-slop/*`. Plugin specifiers in your file resolve relative to your file. Examples of what
the apps layer on top (rules too specific to share): ShopKartOS's `no-db-write-in-loop` (database writes inside loops) and PublyApp's `publy/*`
rules (dayjs, lodash imports, route preloads, …), each in a plugin of the app's own:

```jsonc
{
	"extends": ["./node_modules/@radandevist/radan-ui/lint/oxlint.json"],
	"jsPlugins": [
		{ "name": "shop", "specifier": "./tools/oxlint/shop/index.ts" }, // e.g. shop/no-db-write-in-loop
		{ "name": "publy", "specifier": "@org/lint-ts/publy" } // e.g. publy/no-direct-dayjs-in-components
	],
	"rules": {
		"shop/no-db-write-in-loop": "error",
		"publy/no-direct-dayjs-in-components": "error",
		"anti-slop/no-object-parameters": "off" // tighten or relax a shared rule here
	}
}
```

Plugin names must be unique, so an app plugin cannot also be called `house` or `anti-slop`: use your own name (the
`shop/…` rule above was `house/no-db-write-in-loop` while vendored). Type-aware rules need `"options": { "typeAware": true }`
in your own file.

Format with the shared oxfmt config:

```sh
oxfmt -c node_modules/@radandevist/radan-ui/lint/oxfmt.json
```

### Docs and catalog

- `docs/DESIGN.md` — the visual language: tokens, light/dark, density, radius, shadows, status tones, motion,
  accessibility.
- `docs/rules/README.md` — the index of the binding front-end rules. An app's `AGENTS.md` points at this index
  (`node_modules/@radandevist/radan-ui/docs/rules/README.md`); it lists every rule and agents follow its links.
- The docs site, deployed to <https://radandevist.github.io/radan-ui/> on each push to `main` (`apps/docs/`). The tokens
  catalog (`apps/catalog/`) stays for the visual regression baselines.

## Contributing and releases

Clone the repo, `pnpm install`, then `pnpm check` (typecheck, lint, format, React Doctor, tests, build, package checks, size budget);
CI runs the same on every PR. Every PR that changes the package carries a changeset (`pnpm changeset`). Merging to
`main` updates a `chore: version packages` PR; merging that PR publishes to npm through Trusted Publishing (OIDC, no
token) and creates the GitHub release. Details in `CONTRIBUTING.md`.
