---
'@radandevist/radan-ui': minor
---

Add `Disclosure` (web; `Disclosure.Group`, `Disclosure.Trigger`, `Disclosure.Heading`, `Disclosure.Icon`, `Disclosure.Label`, `Disclosure.Meta` with `Disclosure.Meta.Icon`, `Disclosure.Content`, and their skeletons): a fold row — muted 20 px icon, semibold label, 13 px meta on the right (`tone="warning"` for points to check, said in words by `Meta.Icon label`), a chevron that turns when open — whose content folds open below in `Collapse`. Controlled (`open` + `onOpenChange`) or not (`defaultOpen`); a native button with `aria-expanded` / `aria-controls`, the content a region named by the label. `Disclosure.Group` stacks rows with the library hairline; `Disclosure.Heading` gives a section that does not fold (always open) the same row look; `render={<section />}` changes the root element. On a short row a muted meta is cut first, a warning meta is never cut (the label is).
