---
'@radandevist/radan-ui': patch
---

Native `Input` and unframed `Stepper` value: the field is now a box (a View) around the TextInput, and the hairline and the focus / invalid rings are drawn on the box. On Android, a box-shadow change on the TextInput rebuilt its background and put the EditText theme padding back. After a tap, the text lost its start padding and was cut, and it stayed that way after blur (#150).

The app's layout classes (`w-*`, `m-*`, `flex-*`, `self-*`, …) and its `shadow-*` / `ring-*` now go to the box; the rest stays on the TextInput.
