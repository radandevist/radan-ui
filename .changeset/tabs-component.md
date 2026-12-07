---
'@radandevist/radan-ui': minor
---

New `Tabs` compound, web only, promoted as is from ShopKartOS: `Tabs` (root, `value` / `onValueChange`), `Tabs.List` (`variant="underline"` by default, or `"segmented"`; the variant reaches every tab by context), `Tabs.Tab` (icon and label as children), `Tabs.Count` (shows what it is given, 0 included; leave it out to show none), `Tabs.Panel`. Underline is for a page's main content (44 / 36 px), segmented for a closed surface such as a drawer, modal, panel or menu (40 / 30 px). A tab is a button by default; `render={<a href="…" />}` or your router's `Link` makes it a link with the same look and keyboard. `Tabs.List.Skeleton`, `Tabs.Tab.Skeleton`, `Tabs.Tab.Label.Skeleton` and `Tabs.Count.Skeleton` mirror both looks.

```tsx
<Tabs value={tab} onValueChange={setTab}>
	<Tabs.List variant="segmented">
		<Tabs.Tab value="open">
			<IconBox />
			Open
			<Tabs.Count>3</Tabs.Count>
		</Tabs.Tab>
		<Tabs.Tab value="done" render={<a href="/done" />}>
			Done
		</Tabs.Tab>
	</Tabs.List>
</Tabs>
```
