---
'@radandevist/radan-ui': minor
---

Add the native page transitions: `PageBack` (44 px, guarded, the Android back button mapped to it) with its skeleton, and `PageStack`, the web's iPhone and Material styles played with Animated for an app that keeps its own navigation (`resolveTransitionStyle` for `auto`, no slide under reduced motion, the leaving screen drawn over the one it reveals on an iPhone back).
