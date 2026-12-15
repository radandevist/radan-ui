---
'@radandevist/radan-ui': minor
---

New `ResponsiveMenu` (`@radandevist/radan-ui/responsive-menu`, web): one choice menu that is a bottom sheet below `md` and a dropdown from `md`. Compose `ResponsiveMenu.Trigger` and `ResponsiveMenu.Content` with `Title`, `Subtitle`, `Heading`, `Separator` and `Option` (`Option.Icon`, `Option.Label`, `Option.Meta`); the checked option is ringed in the sheet and carries a check, a disabled one is dimmed. The sheet swipes down, closes on Escape or a backdrop tap, and traps focus. `Option` and its parts (`Icon`, `Label`, `Meta`) have a `.Skeleton`. `Content` takes the required `title` that names the sheet and the dropdown.
