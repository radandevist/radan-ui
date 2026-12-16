---
'@radandevist/radan-ui': patch
---

Native: alpha colours (`bg-foreground/10`, `bg-black/35`, `text-x/70`, `border-x/10`…) now paint on the device. The native theme re-emits those utilities with both color-mix weights; Metro's JSON hand-off turned the missing one into `null` and react-native-css dropped the colour (blank skeletons, no sheet scrim, untinted toast tiles).
