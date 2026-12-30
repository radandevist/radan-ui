---
'@radandevist/radan-ui': patch
---

`Sheet` and `AddPanel`: the second click of a double click on the button that opens them no longer closes them (it landed on the backdrop). In `AddPanel`, a double click on a row is one choice wherever the list moved, and chips of people with the same name end with the end of their detail (the end of the address before the @), so two of them never read the same.
