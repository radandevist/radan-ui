---
'@radandevist/radan-ui': patch
---

Keep the code shared between components (Collapse inside Disclosure, the bones inside every skeleton) in its platform's folder (`dist/web/_chunks`, `dist/native/_chunks`), so an app's `@source` on `dist/web` or `dist/native` generates their classes.
