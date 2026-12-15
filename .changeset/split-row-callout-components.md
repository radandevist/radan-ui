---
'@radandevist/radan-ui': minor
---

Add `SplitBar`, `DataRow` and `Callout` (web), each with its skeleton.

- `SplitBar` (`SplitBar.Segment`, `SplitBar.Legend`): a thin bar split into proportional segments in theme tones (`info`, `warning`, `neutral`, `success`), and the matching legend dot for a row's label. A named list to screen readers: each segment reads its name and share. Zero, negative and non-finite values are skipped; a share under 1 % keeps 4 px.
- `DataRow` (`DataRow.List`, `DataRow.Label`, `DataRow.Icon`, `DataRow.Secondary`, `DataRow.Value`): a label–value row in a `dl`: muted 16 px icon, one-line label cut with an ellipsis, optional muted secondary value, semibold tabular value. `DataRow.List variant`: `divided` (default, hairline between rows) or `plain`.
- `Callout` (`Callout.Icon`, `Callout.Text`): a short inline note, `warning` or `info`; the icon takes the tone, its `label` says the tone in words.
