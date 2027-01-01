---
'@radandevist/radan-ui': minor
---

Add `Avatar` (web) and eight avatar colour tokens (`avatar-1` to `avatar-8`, `avatar-foreground`): the picture, else the initials of a name on a colour that is always the same for the same name, round for a person and square for an organisation, in five sizes (20, 28, 32, 40, 56 px). A slow or broken picture leaves the initials in the same box, `Avatar.Icon` shows a glyph for something with no name, it is hidden from screen readers unless given an `accessibilityLabel`, and it has a skeleton.
