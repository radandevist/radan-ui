---
'@radandevist/radan-ui': minor
---

Add `BoneTextLine` (`@radandevist/radan-ui/bone-text-line`), ShopKartOS's `TextLineBone`: a text bone inside the real line box of its text size (box xs 16, sm/md 20, lg 24, xl 28, title 32 px; bar 12, 14, 16, 20, 20, 28 px), so stacked lines keep the gap real text has. `width` is a Tailwind class or a number of px. The Card Title/Description, Toast label/title/description/time and Tabs label/count skeletons now use it in place of their hand-made `h-lh` boxes, with the same geometry.

Deprecated: `BoneLine` (no line box, stacked lines touch). Use `BoneTextLine`; `BoneLine` stays until the next major, unchanged.
