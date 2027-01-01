---
'@radandevist/radan-ui': minor
---

`ResponsiveMenu.CheckboxItem` (a row with its box, always drawn, in the library's `Checkbox` look: `checked` and `onCheckedChange`, the menu stays open) and `ResponsiveMenu.RadioGroup` (`value`, `onValueChange`: its `Option`s become radio rows, a press changes the value and closes the menu), in a menu of actions. Controlled and nothing else: the box shows `checked`, every press calls `onCheckedChange` once, so ten quick presses are ten calls. They follow the rules of `Item`: a disabled row with its reason, no press reaching the row that holds the menu, the 350 ms rise guard, group names in the sheet, type-ahead, forced colours, a held Enter or Space never repeats. The menu's context is now memoised, so a press re-renders the pressed row only. Web and native.
