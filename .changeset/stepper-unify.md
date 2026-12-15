---
'@radandevist/radan-ui': minor
---

`Stepper` covers the in-frame number field too: `Stepper.Frame` (value · − · + inside the Input's frame) with `Stepper.Unit` (suffix, spoken in `aria-valuetext`), `Stepper.Skeleton.Frame`, a `parse` / `format` pair (French decimal comma), `snap={false}` (typed precision kept), `onEmpty` / `onInvalid`, `invalid` on `Stepper.Value`, and `stepperUnit(unit)` (Ar 1, % 0.1 capped at 100, kg and m³ 0.01). Aimed at replacing ShopKartOS's `StepInput`, `NumberStepper` and `QuantityStepper`.
