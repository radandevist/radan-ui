# Visual consistency: one language, no one-off looks (HARD)

The same pattern looks and behaves the same everywhere; every visible value comes from a token, every pattern from one
shared primitive — a screen that needs a different look takes a **named, documented token override**, never its own
colours, radii or copy of a component.

- **Tokens, never raw values.** No hex/`rgb()`/`color-mix()`/ad-hoc `!important` in a component or page: colours,
  radii, shadows and status tones are `--radan-ui-*` tokens or the Tailwind utilities mapped to them
  (`bg-card`, `rounded-control`, `shadow-raised-control`). See [DESIGN.md](../DESIGN.md).
- **One shared primitive per pattern.** Card, button, pill, tabs, drawer, state view, skeleton: use the library's;
  never re-implement one locally or restyle one beyond its variants. A missing variant belongs in the library.
- **Tabs: two looks, one component** (`Tabs`, `Tabs.List variant`). **Underline** is the main content of a page.
  **Segmented** is for a closed surface (drawer, modal, panel, menu). A choice in a form is not a tab (use a radio
  group or a select). A tab that navigates is a link (`render={<a href />}` / your router's `Link`): same look.
- **Flat surfaces, crisp hairlines.** Cards and sections are outlined by the 1px ring shadow
  (`shadow-raised-control`), not a drop shadow; a real `border` **or** the ring, never both.
- **Radius scales with control height**; `rounded-full` only for genuinely circular things (avatars, dots, spinners).
- **One height and one radius per action cluster.** Header buttons, toolbar buttons and menu rows come from the same
  component and size variant — no ad-hoc heights, sizes or inline colours.
- **Colour has one job.** Primary/accent for the selected or primary affordance, destructive for destruction,
  status tones for status. Hover is muted (`bg-muted`, a light grey distinct from both page and card), not accent-coloured; meaning is never colour-only (a status
  carries a label).
- **Destructive actions live in a dedicated section** of a detail view, never in its header; list row actions and
  bulk menus are exempt.
- **Empty and error states come from one shared family** (`@radandevist/radan-ui/app-state`, the look ShopKartOS
  ships — decided 24/11), at three documented scales: **error 144 px (`h1` 20), empty 120 px (`h2` 18), compact
  96 px (`h2` 16)** — two tinted rings around a tilted tile, never re-flattened, never re-drawn per page, except the
  documented app-side exceptions: the 13 ad-hoc collection empties (A5, A14–A25) and the « Next visit » card
  ([spec](../specs/2026-11-24-error-pages-empty-states-design.md)). The tile's
  1px `border` **and** its raised-control ring together are the one documented border+ring exception to the shadow
  rule (see [DESIGN.md](../DESIGN.md#11-state-views)). The copy stays honest: the cause in plain words, and the next
  action offered; never a bare "something went wrong", never fabricated data — a field the contract doesn't provide
  is omitted. Loading states are **skeletons**: they mirror their component's surface — see
  [skeletons.md](./skeletons.md).
- **Layout constants are shared too**: the theme defines no z-index or container-width tokens — use Tailwind's
  `z-*` / `max-w-*` scales consistently, never an arbitrary `z-[…]`; take the lowest scale step that works. To open
  `Sheet` or `ResponsiveMenu` above a higher surface of the app (web), set `--sheet-layer` on `:root` (default 50; the
  `ResponsiveMenu` dropdown follows it, or its own `--menu-layer`), never a `z-*` class on them. Don't
  invent a shared tier or a third container width the theme doesn't provide.
- **An override is a named exception** (comment + one line in the project's docs), scoped to a project, a component
  or a single surface — never a per-page variant class, never a fork.

## A busy button keeps its size

A busy button (`loading`, or a passed `aria-busy`: the same state) never changes width or height. The spinner is inside
the label, before its children (`data-spinner`). With an icon in the label the icon is hidden and the spinner, at the
same glyph size (`size-4`, `size-3` on `icon-xs`), takes its place; the text stays visible. Without an icon (text only,
`icon` buttons) the label is kept at `opacity-0` (never `invisible`: it must stay in the accessibility tree, the button
keeps its name) under a second, centred, absolute spinner outside the label. Signal waiting with
`loading`; never swap the label for a shorter one, never add a node beside the label.
Tests: `button.web.test.tsx` (busy cases), catalog page `button`.
