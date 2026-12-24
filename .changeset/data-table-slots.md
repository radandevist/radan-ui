---
'@radandevist/radan-ui': minor
---

`DataTable`: put a "select all" checkbox in a header with the `lead` of a column; pass any `div` prop to `DataTable.Head` and `DataTable.Body`; leave the totals row out of the skeleton with `totals={false}` and give it a `className`. In a parent with a fixed height the header and the totals now stay aligned with rows that show a scrollbar, and the table's inner layers no longer compete with the page's.
