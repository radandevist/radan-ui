---
'@radandevist/radan-ui': patch
---

`DataTable`: the sideways scroll near an edge no longer undoes the person's own scroll. There is no left zone over the pinned first column (ticking a row there sent a scrolled table back to the start), and a sideways wheel or swipe, a press, a touch, or reduced motion stops or never starts it; it stays stopped until the pointer has left the zone. A sorted column that is not `sortable` for the moment keeps its arrow (its button stays disabled, `aria-sort` stays). `DataTable.Footer` takes the props of a `div` (an `aria-label` makes it a named group). A short table keeps its vertical lines down to the totals in a `flex min-h-full flex-col` page.
