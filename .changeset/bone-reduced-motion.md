---
'@radandevist/radan-ui': patch
---

Skeleton bones (web) stop pulsing under `prefers-reduced-motion`: `Bone` and everything built on it (`BoneLine`, `BonePill`, `BoneText`, every `<Component>.Skeleton`) now carry `motion-reduce:animate-none`.
