---
'@radandevist/radan-ui': minor
---

`Stepper` covers the in-frame number field too: `Stepper.Frame` (value · − · + inside the Input's frame) with `Stepper.Unit` (suffix, spoken in `aria-valuetext`), `Stepper.Skeleton.Frame`, a `parse` / `format` pair (French decimal comma), `snap={false}` (typed precision kept), `onEmpty` / `onInvalid`, `invalid` on `Stepper.Value`, a step derived from the value's decimals when no `step` is given, a typed number passed to the form as typed (clamped on blur, kept while `invalid`), `sanitize`, and `Stepper.Value` passing the input's own props through (id, name, placeholder, aria-describedby, onBlur, onKeyDown, ref…). Aimed at replacing ShopKartOS's `StepInput`, `NumberStepper` and `QuantityStepper`.
