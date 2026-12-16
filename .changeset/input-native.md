---
'@radandevist/radan-ui': minor
---

Add the native Input (a TextInput with the web field's look): `type` picks the keyboard, focus ring, invalid and disabled states, the muted placeholder, and `nativeID` / `accessibilityLabelledBy` to tie it to a visible label. The contract now exports `InputFieldProps`, the props both platforms share. `type="date"` is a plain text field on native (no picker yet).
