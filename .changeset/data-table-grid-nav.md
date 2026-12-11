---
'@radandevist/radan-ui': minor
---

`DataTable` now has a fluid column, a row height and an optional keyboard grid. A column without `width` takes the space the others leave (at least 160 px). `rowHeight` (44, 48, 52 or 56) sets the height of rows and group heads; 48 stays the default. `navigation="grid"` makes the body a grid with one tab stop: the arrow keys, Home and End move between cells, and Enter still belongs to the row. Tables that use none of these look and behave as before.
