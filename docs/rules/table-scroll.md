# The page scrolls, never the table (HARD)

**HARD, owner decision 25/12/2026**, for every app.

On a table page the page scrolls up and down. The table never has a vertical scroll of its own: it only scrolls
sideways, and its header and totals stay visible.

Web scope, from `md`: below it `DataTable` shows the caller's cards, and the page scrolls them too.

**Why.** A table with its own scroll puts a second scrollbar in the page: the wheel does one thing over the rows and
another beside them, the rows get a small window, and the scrollbar takes its width from the rows but not from the header.

- **What scrolls** is the page's one scroller: the app's `<main>`, the window, or the body of a drawer. `DataTable` is
  built for it: the header and the totals are pinned in that scroller, outside the box that scrolls the rows sideways,
  and they follow that box.
- **Nothing between that scroller and the table has a fixed height.** The column that holds the table is
  `flex min-h-full flex-col`, never `h-full` or a `max-h-*`: with a bounded height the rows scroll inside the table again.
- **Offsets.** `DataTable.Head top` and `DataTable.Footer bottom` say where the two pin. A padding of the scroller is
  taken back (32 px: `md:-top-8`, `md:-bottom-8`), and what is already pinned there is added.
- **Toolbar and filters above**: the row with the search and the filters pins at the top, and the header right under it.
  That row can wrap, so measure its height (`md:top-[calc(var(--search-height,56px)-32px)]`). The title and the figures scroll away.
- **Pager below**: on a list page it pins at the bottom, and the totals pin above it (`bottom` = its height, less the
  padding taken back). It is never inside the sideways box. A new page of rows starts at the top of the list: scroll to an
  element that is not pinned itself.
- **In a drawer** the drawer's body scrolls, not the table, and the header pins at the top of that body. The body is often a
  flex column of fixed height: put the table in a plain block, or give it `md:flex-none`, or it shrinks and scrolls.
- **In a card** the page still scrolls, and the header pins at the top of the page while the card is on screen. The card
  rounds its corners with `overflow-clip`: with `overflow-hidden` it becomes the box the header pins in, and the
  header leaves with it. The pager is not pinned.
- **A short table** has no scroll at all. On a list page it fills the height left, with the totals at the bottom; in a card or
  a drawer, `md:min-h-0` drops its 320 px minimum.
- **No layout change caused by scrolling.** Nothing folds, narrows or changes size because the page or the table moved. If a
  column or a panel can fold, a button does it, and the choice lives in the URL.

## Lessons

- **A sideways scroller is a vertical one too.** `overflow-x: auto` makes the browser compute `overflow-y: auto`, so a
  header inside that box sticks to the box, not to the page. That is why the header is a table of its own.
- **A column that folded on scroll undid itself.** Narrower, the table no longer overflowed, the browser put the scroll back
  to 0, and the column opened again. A button replaced it.
- **Keyboard focus hides under what is pinned.** `navigation="grid"` keeps a cell clear of a 40 px header and totals; a pinned
  toolbar or pager needs `scroll-padding` on the page's scroller.

## How it is checked

- **In the library**, `apps/catalog/tests/table-scroll.spec.ts` runs `DataTable` in a real browser: in a page, a window, a
  drawer and a card the rows never scroll and the header stays; in a parent of fixed height, or a clipping card, it fails.
- **In each app**, the same check ships in `@radandevist/radan-ui/qa`. Every app owns one Playwright test that opens each of its table
  pages (and one table in a drawer), from `md`, with more rows than the screen holds:

```ts
import { tableScrollProblems } from '@radandevist/radan-ui/qa';

expect(await tableScrollProblems(page)).toEqual([]);
```

  It throws when no table is long enough to prove anything, so it never passes for nothing. A new table page joins that test in the
  pull request that adds it.
- **In review**: no size or layout that depends on a scroll position. No tool checks that one.

Related: [forms-in-drawer.md](./forms-in-drawer.md), [mobile-native.md](./mobile-native.md),
[visual-consistency.md](./visual-consistency.md).
