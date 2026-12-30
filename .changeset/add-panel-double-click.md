---
'@radandevist/radan-ui': patch
---

`Sheet` and `AddPanel`: the second click of a double click on the button that opens them no longer closes them (it landed on the backdrop). In `AddPanel`, a double click on a row is one choice wherever the list moved, and chips of people with the same name show their detail cut so that the start and the end stay visible (the start shrinks, the last four characters before the `@` stay, the domain shrinks first).
