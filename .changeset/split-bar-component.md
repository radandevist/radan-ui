---
'@radandevist/radan-ui': minor
---

Add `SplitBar` (web; `SplitBar.Segment`, `SplitBar.Legend`, `SplitBar.Skeleton`): a thin bar split into proportional segments in the chart tones (`chart-1` … `chart-4`), and the matching legend dot for a row's label. A named list to screen readers: each segment reads its name and share. Zero, negative and non-finite values are skipped; a share under 1 % keeps 4 px; nothing to split shows an outlined empty track.
