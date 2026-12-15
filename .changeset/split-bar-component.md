---
'@radandevist/radan-ui': minor
---

Add `SplitBar` (web; `SplitBar.Segment`, `SplitBar.Legend`, `SplitBar.Skeleton`): a thin bar split into proportional segments in the chart tones (`chart-1` … `chart-4`), and the matching legend dot for a row's label. An explicit list (`role="list"`) to screen readers: each segment reads its name and its share, in whole percents that add up to 100 (a share under 1 % reads "< 1 %"), in the required `locale`. Zero, negative and non-finite values are skipped; a share under 1 % keeps 4 px; nothing to split shows an outlined empty track. Segments must be direct children (or in arrays / fragments): one wrapped in another component is dropped, with a warning in development.
