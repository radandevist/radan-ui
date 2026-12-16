---
'@radandevist/radan-ui': minor
---

Add the native Toast and Toaster: a system-notification card, full width less 12 px a side, dropping in under the status bar; `toast()` with `success` / `error` / `warning` / `info` / `loading`, replace in place by `id`, `dismiss`, and sonner's `onDismiss` / `onAutoClose`; a stack like sonner's (newest in front, `visibleToasts` behind), swipe up or sideways and timeout to dismiss (a finger on a card holds its time), drawn over an open native Sheet, each toast announced to the screen reader, reduced motion respected, and the skeletons. The web's `ToasterProps` now lives in `toast.web.tsx` (same export, same shape); the shared props are `ToasterBaseProps`.
