---
'@radandevist/radan-ui': patch
---

`DataTable`: the sideways scroll near an edge no longer fights the person. The left zone starts at the right edge of the pinned first column and no zone lies over that column (ticking a row there sent a scrolled table back to the start). Once the person acts (a sideways wheel or swipe, shift+wheel, a press, a drag that began elsewhere, a key that moves the focus) the table stays still until the pointer has left the zone, whatever scrolls meanwhile; a touch and reduced motion never start it. A sorted column that is not `sortable` for the moment keeps its arrow (its button stays disabled, `aria-sort` stays). `DataTable.Footer` takes the props of a `div`: an `aria-label` names it as a group, or as the totals row group in a grid.

A short table keeps its vertical lines down to the totals in every page where the 320 px minimum leaves room: a plain page, a card, a drawer and a `flex min-h-full flex-col` page. Visible change: the `Empty` state is now centred in the height left, as it already was where the page had a definite height, instead of sitting at the top.
