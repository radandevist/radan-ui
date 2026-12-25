# One frame around every page: `AppShell` (HARD)

**HARD, owner decision 25/12/2026**, for every app, on the web. The icon rail, the side panel, the top bar and the page area
come from `AppShell`. An app never draws its own frame, and never a second one for its loading state.

**Why.** A frame copied from app to app drifts: other widths, another breakpoint, a loading frame that no longer looks like the
real one, and widths where a whole group of pages has no link left.

## What is fixed

- **Sizes, from `md` (768 px)**: rail 56 px, panel 247 px, top bar 68 px. The panel shows from the same width as the rail, never
  later.
- **`AppShell.Main` is a real `<main>` and the only scroller** from `md`. Below it, the window scrolls. A page adds no
  scroller of its own around its content, and a table never scrolls up and down by itself.
- **`panelOpen` is controlled.** The panel slides under the rail in 320 ms, and at once with reduced motion.
- **No `transform`, `contain`, `filter` or `will-change` on `AppShell` and `AppShell.Body`**: the page transitions and every
  `fixed` element (back arrow, drawer) are placed in the window, and one of these would place them in the frame.
- **Printed**, the page is whole: the rail and the panel are left out, and `AppShell.Main` stops scrolling.
- **Layers are variables**, set once on `:root`: `--rail-layer` (1), `--tooltip-layer` (50).

## What the app keeps

- Its router (each link comes through `render`), its words, its permissions, its counts, its breadcrumb and its controls.
- **The state of the panel, in a cookie**, so that the server draws it right at once. Not in the browser's storage: the first image
  would be wrong for whoever closed it.
- **Its phone navigation**, opened by `PhoneTopBar.Menu` in `AppShell.TopBar`.
- The padding and the widest width of its pages, as classes on `AppShell.Main`.

## Every link can be reached at every width

What is hidden at a width has a button that shows it at that width. A page without a panel leaves out `AppShell.Panel` and
`AppShell.PanelToggle`.

## The skeleton has the same boxes

- Each part has its `Skeleton`, drawn with the class list of the real part. Real entries and skeletons mix: an entry waiting for
  a permission is an `AppShell.Panel.Item.Skeleton` among real ones.
- Every part and every skeleton passes the props of its element: a test id, `inert`, `aria-hidden`. No box around them.
- They hold no name, no link and no text: a frame built from them can be served before the session is checked.
- They say nothing to a screen reader. The skeleton of the page, in `AppShell.Main`, does ([skeletons.md](./skeletons.md)).

## How it is checked

- **In the library**, `apps/catalog/tests/app-shell.spec.ts` measures the frame and its skeleton in a real browser.
- **In each app**, one Playwright test opens a page of each section that has a panel:

```ts
import { panelLinkProblems } from '@radandevist/radan-ui/qa';

expect(await panelLinkProblems(page, page.getByRole('button', { name: 'Open navigation' }))).toEqual([]);
```

  The second argument is the button of the phone navigation. The check presses it, or the panel's toggle, then puts things back:
  the toggle is pressed again, a phone navigation is closed with Escape. The links inside `AppShell.Main` do not count: another
  page does not have them.
- **It checks links (`<a href>`), not buttons.** A panel made of buttons only (filters, sections of a long page) makes it throw,
  so that it never passes for nothing: leave that page out, and test its buttons by hand at the three widths.
- **In review**: no other frame, and no scroller around a page.

Related: [mobile-native.md](./mobile-native.md), [native-navigation.md](./native-navigation.md), [motion.md](./motion.md).
