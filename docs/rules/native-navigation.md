# Native navigation on the mobile web (HARD)

Below `md`, moving from one page to another must look and behave like a native app's screen stack: a user holding the
phone must not be able to tell it is a website. A page change that only swaps the content under a fixed header reads as
« a website » and is rejected.

Web scope: this rule describes the web implementation below `md`, in a client-side (single-page) router. From `md`
up, pages change without a transition.
Native (Expo): the same styles, played by the library's `PageStack` (`@radandevist/radan-ui/page-transition`, Animated,
no navigation dependency) for an app that keeps its own navigation and passes the screen's key and its direction.
It keeps the last 5 screens mounted, hidden and inert, so a back reveals the previous screen with its real content and
its scroll position (a sixth screen back remounts from the app's cache); the screen gone back from is dropped after its
exit. Every screen change dismisses the keyboard, and a `Sheet` (a Modal, a window over every screen) of a screen that
is not current hides at once, on the push's first frame, with no exit animation; it comes back still open on the way
back, its contents remounted (uncontrolled field text and its inner scroll start fresh). `PageBack` / `PhoneTopBar.Back` is the arrow; the Android back button calls the current screen's arrow (handled:
the system never leaves the app behind our navigation). Reduced motion swaps screens at once.

## Screens

- **A screen is the whole viewport, top bar included.** Every screen below the top level (a detail page, the
  notifications, any full-screen view reached from the top bar) owns its top bar: back arrow, title, its actions. The
  app shell's bar is not a fixed frame the pages slide under. Product decision: the bar moves with its screen (iOS
  keeps its bar and fades only its contents; we deliberately move the whole screen).
- **Top-level screens** are the sections of the menu. They keep the shell's bar with the menu button; in a fade
  between two of them the whole viewport, that bar included, cross-fades.
- How the router nests its routes is free; what the user sees is one screen replacing another.

## History and direction

- **Opening a screen pushes one history entry**; closing it goes back one. An overlay screen (the notifications) is a
  screen like the others: one entry, same transitions, no exception.
- **The direction comes from the actual navigation**, not from the button used. The first matching row wins:

  | Navigation | Transition |
  | --- | --- |
  | reload, direct load, deep link, first paint | none |
  | top-level section → top-level section (menu, or Back between two sections) | fade |
  | a history traversal to an earlier entry (top-bar arrow, phone back button, browser back) | back |
  | the arrow of a screen with no earlier entry, to its parent | back |
  | a history traversal to a later entry (forward) | push |
  | any other navigation to a screen below the top level | push |
  | anything else | fade |

- **The back arrow** is in the top bar, next to the title, on every screen below the top level. It goes back in
  history only when the app itself has an earlier entry (an app-owned index kept in `history.state`, never
  `history.length`, which counts other sites), else it **replaces** the current entry with the screen's parent (no
  new entry, the index unchanged): it never leaves the app. A
  system edge gesture is never the only way back.

## What the user sees

- **Back: the leaving screen animates out over the previous screen, which is already there underneath with its real
  content and its scroll position** — never its skeleton, never a blank beat. The router swaps the DOM inside the
  transition's update; the leaving screen's snapshot stays on screen until its exit has completed. The previous screen renders from the cache (router / query cache) it was left with, so
  it is paintable at once; its scroll is restored inside the transition's update, after the leaving screen's snapshot
  is taken. On back the leaving screen is drawn above the one revealed (the default view-transition order is the
  opposite and must be swapped).
- **Exception to « real content » on back**: the arrow's fallback to a parent never visited (a deep link) may show the
  parent's own skeleton, since nothing is cached.
- Other history traversals: between two top-level sections, see **Fade**; on iOS, one the app did not start, see
  **Implementation**.
- **Push: the incoming screen enters with its real top bar.** The bar's title comes from the route or from cached data,
  never a skeleton; the body may show its own skeleton while its data loads, as a native screen does.
- **Fade**: for any switch between two top-level sections, by the menu or by Back/Forward, as switching sections is in
  a native app's menu or tabs. **iPhone: none, the switch is instant** (as tabs are on iOS). **Material: the M3 fade
  through** (the old screen fades out, then the new one fades in and scales up). A change of **screen inside one page**
  (a search param such as `?section=` that opens a screen of its own below `md`) is a screen change, not a change inside
  the page: index to section a push, section to index a back, section to section a push, replaced in place none.

## Styles

Two styles. Initial values below; the shared module's tokens are the source of truth once it ships, tuned in the trial
(radandevist/shopkart-os#238).

- **iPhone**: push = the new screen slides in from the right (100 % → 0) and covers the old one, which moves 0 → −30 %
  and dims (a black veil 0 → 0.1 opacity); back = the exact reverse. 350 ms, `cubic-bezier(0.32, 0.72, 0, 1)`.
- **Android (Material 3 shared axis X)**: push = the outgoing screen moves 0 → −30 px and fades out, the incoming one
  moves 30 px → 0 and fades in; back = mirrored. 300 ms; incoming `cubic-bezier(0.05, 0.7, 0.1, 1)`, outgoing
  `cubic-bezier(0.3, 0, 0.8, 0.15)`.
- **Fade** (Material only; iPhone has none): fade through, the outgoing screen fades out in 90 ms, the incoming one
  fades in and scales 0.92 → 1 in 210 ms (`cubic-bezier(0.05, 0.7, 0.1, 1)`), after the first.
- The durations and curves are tokens on `:root` in `page-transition.css` (`--radan-ui-page-ios-duration`,
  `-ios-ease`, `-material-duration`, `-material-ease-in`, `-material-ease-out`, `-fade-out`, `-fade-in`); their defaults
  are the values above and the only supported way to change them.

## Setting and precedence

- One per-device setting, stored under the key `radan-ui:page-transition`, values `auto` (default) | `ios` |
  `material` | `none`. Each app labels it in its own i18n catalog (English: « Automatic (by phone) », « iPhone style »,
  « Android style (Material 3) », « None »).
- `auto` = the platform's own: iOS and iPadOS → `ios` (an iPad asking for the desktop site reports a Mac user agent:
  a Mac user agent with `navigator.maxTouchPoints > 1` is iPadOS); Android → `material`; anything else → `ios`.
- **Precedence**: the OS's reduced-motion setting forces `none`; otherwise the stored setting; `auto` resolves by
  platform. The result is `<html data-motion>` (`ios | material | none`): the only attribute any surface reads to decide
  how it moves. The library writes it (`MotionScript` in the head, before the first paint; `writeStyle`; the `storage`
  and reduced-motion listeners of `installPageTransitions`), nobody else does. The per-style duration tokens apply below
  `md` only; `none` and reduced motion apply at every width, and `none` means 1 ms, never 0, wherever something waits
  for `transitionend`.

## Implementation

- The library ships it: `@radandevist/radan-ui/page-transition` (direction marking, style storage, `data-motion`,
  `MotionScript`, back arrow with its tap guard) and `@radandevist/radan-ui/page-transition.css`. The core is
  router-free; the TanStack Router adapter is `@radandevist/radan-ui/page-transition-tanstack-router` (README). The marks are ShopKartOS's: a history
  traversal (popstate), a traversal the app starts itself (the arrow, the sheet's close) and the arrow's fallback to the
  parent are read once by the next transition; nothing expires them and `goBack` is synchronous.

- The browser View Transitions API (same-document), driven by the router. The style is `data-page-transition` and
  the direction `data-page-direction` (`push`, `back`, `fade`) on `<html>`, set before the transition starts, so it
  works without view-transition types; CSS-only animations on the view-transition pseudo-elements. Page transitions are the one exception to [motion.md](./motion.md)'s « everything
  that appears or disappears goes through `Collapse` ».
- **Supported**: Chrome / Android 111+ and Safari / iOS 18+. Elsewhere the screen changes with no animation: an
  accepted degradation, never a broken or half animation.
- **A browser's own back animation wins**: when the browser reports it already animated a back
  (`hasUAVisualTransition` on the navigation or popstate event), the app adds no second transition. On iOS, where
  Safari's edge swipe animates without reporting it, a history traversal the app did not start itself (not the
  top-bar arrow) gets no app transition: never a double animation.
- One shared module owns the setting, the platform detection, the direction and the CSS; apps wire their router to it
  and never hand-roll a page slide. The module ships with an acceptance test per case: push, back by arrow, back by
  history (outside iOS), none on an iOS traversal the app did not start, back to parent, fade between sections, none
  on reload, none from `md`, none with reduced motion, none without the API, the style override, an overlay screen,
  and back revealing real content. The direction, style, marks, guard and `data-motion` cases are enforced by the
  tests of the module (`src/components/page-transition/*.test.ts`); the router-bound ones (one transition per navigation, the skeleton swap, the stale-offer rule, the early skeleton, `shownPath`, and the contract with the real pinned router) by `src/components/page-transition-tanstack-router/*.test.*`.

Related: [mobile-native.md](./mobile-native.md), [motion.md](./motion.md), [skeletons.md](./skeletons.md).
