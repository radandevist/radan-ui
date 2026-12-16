---
'@radandevist/radan-ui': minor
---

Add the native page transitions: `PageBack` (44 px, guarded, the Android back button mapped to it) with its skeleton, and `PageStack`, the web's iPhone and Material styles played with Animated for an app that keeps its own navigation (`resolveTransitionStyle` for `auto`, no slide under reduced motion, the leaving screen drawn over the one it reveals on an iPhone back). The stack keeps the last 5 screens mounted and hidden, so a back reveals the earlier screen with its scroll and state; a back during a push plays it back from where it is; `useIsCurrentScreen` tells a screen's parts whether it is the current one.
