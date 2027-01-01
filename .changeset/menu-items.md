---
'@radandevist/radan-ui': minor
---

`ResponsiveMenu` can now be a menu of actions, not only a choice: leave out `value` and `onChange` and fill it with `ResponsiveMenu.Item` (with `Item.Icon`, `Item.Label`, `Item.Description` and `Item.Meta`) and `ResponsiveMenu.Group`. Pressing an item closes the menu and runs `onSelect` once, with the focus back on the trigger (or in the dialog it opens). `tone="danger"` paints a destructive action, `render={<a href />}` makes a real link, and a `disabled` item stays reachable by the keyboard and is read with its reason (`Item.Description`). A press in the menu never reaches the pressable row that holds it, the sheet types ahead like the dropdown, and `side="top"` opens the dropdown upward. Nothing changes for a choice menu (`Option`). Web and native.
