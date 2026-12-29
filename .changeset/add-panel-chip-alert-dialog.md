---
'@radandevist/radan-ui': minor
---

Add `AddPanel` (web): one drawer to add things to the page, a right drawer from 768 px and a bottom sheet below. It holds the whole flow: a server search, the choices as chips on one line (`+98`, `Remove all`, `Choose all`), a plain list with an icon button at the end of each row, a footer, and an alert dialog that names what will be added. Nothing is saved before the confirmation; nothing closes while saving; a save over the server's `limit` is sent in batches; a partly refused save keeps the refused ones chosen with their reason. The words, the icons and the items are yours (no i18n, no word for « person »). Also new: `Chip` and `AlertDialog` (web), the two primitives it is made of.
