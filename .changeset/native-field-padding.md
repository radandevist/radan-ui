---
'@radandevist/radan-ui': patch
---

Native Input and Stepper value: the text is no longer cut at the top on Android. Their text boxes set the padding edges Android reads (it ignored `padding-inline` / `padding-block` and put the EditText theme padding back), with no font padding and the text centred.
