---
'@radandevist/radan-ui': minor
---

Add `DataTable` (`@radandevist/radan-ui/data-table`), the list table promoted from ShopKartOS as-is: a compound component with a pinned header (sort, optional drag-and-drop of headers), a pinned first column, a pinned totals row, sideways scrolling at the edges, `Row` / `Cell`, `Group` (a head row and its lines in an inset, an optional closing foot), `Empty`, the caller's cards below `md` (`Cards`) and `DataTable.Skeleton`. The columns, the labels, the sort state and the cards come from the app: no i18n, no fetching, no router, no table library.
