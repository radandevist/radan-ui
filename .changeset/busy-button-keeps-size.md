---
'@radandevist/radan-ui': patch
---

Fix `Button`: a busy button never changes size. `aria-busy` (passed by the app) now means the same as `loading` (spinner, no pointer events, focus kept). With an icon in the label the spinner takes the icon's slot (same glyph size, text stays); without one the label is kept transparent (it stays in the accessibility tree) under a centred spinner. The native Button keeps the label's box while loading.
