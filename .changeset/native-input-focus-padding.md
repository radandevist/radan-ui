---
'@radandevist/radan-ui': patch
---

Native `Input` and unframed `Stepper` value: the focus and invalid rings are now a 3 px outline instead of a box shadow. On Android a box-shadow change rebuilt the field's background and put the EditText theme padding back. After a tap, the text lost its start padding and was cut at the bottom, and it stayed that way after blur (#150).
