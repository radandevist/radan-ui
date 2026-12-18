---
'@radandevist/radan-ui': minor
---

New `RecordList`, the ready-made phone list for table data, on web and native. One bordered frame with a hairline
between rows; each `RecordList.Item` holds a `RecordList.Title` (one line, cut with an ellipsis), a `RecordList.Status`
(a pill, never cut) and `RecordList.Details` (muted, two lines at most). Give an item `onPress` and the whole row is one
button (at least 44 px tall, visible keyboard focus, hover on web, pressed feedback on native). Every part has its
skeleton. Use it inside `DataTable.Cards` for a table's phone view, or on its own; `DataTable.Cards` still takes your own
cards too.
