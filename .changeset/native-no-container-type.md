---
'@radandevist/radan-ui': patch
---

Native DataRow list and Disclosure row: the container Views carry no type classes any more, so an app's own Text inside them (`text-xs` in `DataRow.Mark`, a Text in a row) keeps its normal line height.
