---
'@radandevist/radan-ui': minor
---

`Toast` is now a real compound component, web only: `Toast` (surface, `type` picks the tone and the role: `alert` for `error` / `warning`, `status` otherwise), `Toast.Icon` (the 40 px tile, the type's glyph or your children), `Toast.Content`, `Toast.Label`, `Toast.Title`, `Toast.Description`, `Toast.Time`, `Toast.Action`. It paints the same look as the toasts of `Toaster` (same tile, same type scale); `Toast.Skeleton` mirrors it part by part (`Toast.Icon.Skeleton`, `Toast.Label.Skeleton`, `Toast.Title.Skeleton`, `Toast.Description.Skeleton`, `Toast.Action.Skeleton`, inside `Toast.Content.Skeleton`), each text bone in a box of the real line height. `Toast.Skeleton` with no children still shows icon, label and title.

```tsx
<Toast type="error">
	<Toast.Icon />
	<Toast.Content>
		<Toast.Label>Error</Toast.Label>
		<Toast.Title>Saving failed</Toast.Title>
	</Toast.Content>
	<Toast.Action>Retry</Toast.Action>
</Toast>
```
