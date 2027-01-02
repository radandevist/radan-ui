---
'@radandevist/radan-ui': minor
---

ResponsiveMenu has one trigger, always the same element, and the surface is chosen at the press: the server and the client draw the same thing, a test id is found once, and the focus stays on the trigger when the window crosses `md`. Also: a dropdown wider than the room next to the edge of the window shifts along its trigger instead of flipping to the other edge, a radio group is named by its group's heading, a menu of actions is no longer wrapped in one more group, `Content` takes `data-*` attributes, and `Sheet.Content` (web) takes an optional `finalFocus`, a function returning where the focus goes when it closes (an element, or `false` to leave it). Tests that picked the sheet's trigger by index (`getAllByRole(...)[1]`) now stub `window.matchMedia` (see the docs).
