---
'@radandevist/radan-ui': patch
---

Native `Input` and unframed `Stepper` value: the field is now a box (a View) around the TextInput, and the hairline and the focus / invalid rings are drawn on the box. On Android, a box-shadow change on the TextInput rebuilt its background and put the EditText theme padding back. After a tap, the text lost its start padding and was cut, and it stayed that way after blur (#150).

The app's layout classes (`w-*`, `m-*`, `flex-*`, `self-*`, …), its visibility classes (`hidden`, `invisible`, `opacity-*`) and its `shadow-*` / `ring-*` now go to the box. `rounded-*`, `size-*` and `aspect-*` go to both; the rest stays on the TextInput. An app's `focus:ring-*` is ignored: the library draws the focus ring.

`cn` now knows the `rounded-input` radius: an app's `rounded-*` on an `Input` replaces it instead of both being kept.

The native theme now re-emits `ring-*`, `inset-ring-*`, `inset-shadow-*` and `ring-offset-*` alpha colours too (`ring-ring/30` was dropped to the label colour, so the focus ring of `Input` and `Stepper` was not drawn).
