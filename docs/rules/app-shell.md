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
- **When the phone drawer opens**: `AppShell.Drawer`'s `open`, set by `PhoneTopBar.Menu` in `AppShell.TopBar`.
- The padding and the widest width of its pages, as classes on `AppShell.Main`.

## The phone drawer: `AppShell.Drawer`

- **Below 768 px the menu is a drawer on the left** with the same `AppShell.Rail` and `AppShell.Panel` as the frame (the app
  gives the same children), lines of 44 px. An app does not draw another phone menu, list of links or sheet.
- **It follows the finger**, and closes by a tap outside, Escape, the system Back or a swipe to the left. It opens by the
  menu button and by a swipe from the left edge. It is a real dialog: named, the focus goes in and comes back to the menu
  button, the page behind is out of reach, and with reduced motion it fades. Nothing is drawn before it opens.
- **The system Back closes it and the page stays.** Opening adds one history entry (same address).
- **The edge swipe never fights the system.** It starts only within 24 px of the edge, with a finger, below 768 px, and never
  on a control, a slider, a box that scrolls sideways, a text selection, or while another dialog is open. It listens
  passively; the page is held still only once the swipe is ours. If the browser takes the gesture (the back swipe of iOS
  Safari, the gesture navigation of Android), the drawer does not open and closes at once what the first move opened. The
  menu button never depends on it.
- **On a detail page** (the back arrow takes the place of the menu button) the left edge is for going back: `edgeSwipe={false}`.
  The drawer is still there for any other way to open it.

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

- **In the library**, `apps/catalog/tests/app-shell.spec.ts` measures the frame and its skeleton in a real browser, and
  `app-shell-drawer.spec.ts` plays the drawer with a real touch screen (the finger, a release on each side of 35 %, a flick,
  a vertical scroll, Back).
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
