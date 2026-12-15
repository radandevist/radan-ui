---
'@radandevist/radan-ui': minor
---

New `Sheet` (`@radandevist/radan-ui/sheet`, web): the bottom sheet on its own, the one `ResponsiveMenu` uses below `md`. Controlled with `open` / `onOpenChange`; compose `Sheet.Trigger` and `Sheet.Content` (required `title` that names it, `maxHeight`, `closeLabel`) with `Sheet.Title`, `Sheet.Description` and any content. It swipes down, closes on Escape or a backdrop tap, traps focus and returns it to the trigger.
