# Binding rules (HARD)

Violating one fails review; a deviation needs an explicit, user-approved justification. One line each — the file
holds the rule in full.

- **Visual consistency: one language, no one-off looks** — tokens never raw values, one shared primitive per pattern,
  flat surfaces with hairline rings, overrides are named exceptions, a busy button keeps its size (`loading`). [`visual-consistency.md`](./visual-consistency.md)
- **Composition: parts through `children`, never config flags** — a component with parts is a compound component
  (`Card.Header`, `Card.Body`); no boolean-prop soup. [`composition.md`](./composition.md) (lint:
  [`no-boolean-prop-soup.md`](./no-boolean-prop-soup.md))
- **Error pages and empty states come from radan-ui** — `app-state` presets and parts, text and actions by children; a
  404 has no retry button, a 403 only the way back. [`error-and-empty-states.md`](./error-and-empty-states.md)
- **Skeletons: one bone per real element, never a grey block** — every component that can load carries its own
  skeleton (`Card.Skeleton`, `Button.Skeleton`…), the generic bones are `BoneLine`, `BonePill`, `BoneText`. [`skeletons.md`](./skeletons.md)
- **Mobile feels native** — below `md`: bottom sheets not popovers, no visible ✕, no bottom nav, page state in the
  URL. [`mobile-native.md`](./mobile-native.md)
- **Native navigation on the mobile web** — below `md` a page change is a screen change of the whole viewport, top bar
  included: push / back / fade / none; on back the leaving screen animates out over the previous one, already shown
  with its content; back arrow in the top bar; iPhone or Material 3 style by platform (user-overridable).
  [`native-navigation.md`](./native-navigation.md)
- **Navigation lessons: one transition per navigation, never a stuck skeleton** — every lesson learned the hard way on
  the mobile web (shared system only, header follows the shown page, stale swaps dropped, never-infinite loading), each
  with the bug that taught it and the test that enforces it. [`navigation.md`](./navigation.md)
- **One frame around every page: `AppShell`** — rail 56 px, panel 247 px, bar 68 px from `md`; `Main` is the only scroller; the
  skeleton has the same boxes; below `md` the menu is `AppShell.Drawer`, with the same rail and panel; every link can be
  reached at every width. [`app-shell.md`](./app-shell.md)
- **Forms in a drawer, never a modal** — right drawer from `md`, bottom sheet below, sticky footer; modals only for
  confirmations. [`forms-in-drawer.md`](./forms-in-drawer.md)
- **Choosing in a list that can grow: a search with chips** — roles, members, organisations: an autocomplete that searches on
  the server, the choices as chips, never a list of checkboxes. [`choosing-in-a-list.md`](./choosing-in-a-list.md)
- **Adding things to the current view: one drawer, `AddPanel`** — a header button opens a right drawer (bottom sheet on a
  phone): a server search, the chosen items as chips on ONE line, a plain list with an icon button at the end of each row,
  « Add 3 people » in the footer, then a confirmation; never a table, never a checkbox. [`adding-to-the-view.md`](./adding-to-the-view.md)
- **Design with 0, 1, 3, 100 and more** — every screen that shows a collection is designed and shown with 0, 1, 3, 100 and more
  than 100 items, long names, a phone and a computer, loading, error and a partly refused save; a zone of choices never grows, a
  window keeps its size and scrolls inside. [`design-with-many.md`](./design-with-many.md)
- **The page scrolls, never the table** — a table only scrolls sideways; its header and totals stay pinned in the page, or
  in the drawer that holds it; no layout change caused by scrolling, a button does it. [`table-scroll.md`](./table-scroll.md)
- **One appear/disappear animation** — everything that appears or disappears goes through `Collapse`; one element
  changing shape morphs; reduced motion respected; page transitions are the one exception
  ([`native-navigation.md`](./native-navigation.md)). [`motion.md`](./motion.md)

The visual language itself (tokens, light/dark, density, radius/shadow, status tones, type, motion, accessibility,
overrides) is [`../DESIGN.md`](../DESIGN.md).

Web scope: the `md` breakpoints in these rules describe the **web** implementation. Native (Expo) has no `md`
contract — `Drawer` / `FormPanel` is always a bottom sheet and menus are action sheets (cross-platform native design,
§5).

## Linking them from an app

Link **this index once** from your `AGENTS.md`, never the rules one by one: a rule added or changed in a release reaches
the app with the dependency bump, with no edit on the app's side.

```markdown
- **radan-ui binding rules (HARD)** — read `node_modules/@radandevist/radan-ui/docs/rules/README.md` and every rule it
  lists before touching UI; they apply in full to this app.
```

Every rule file is listed above with its one-line summary; a new rule is added to this list in the same pull request
that adds its file.
