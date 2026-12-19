---
'@radandevist/radan-ui': minor
---

Breaking look: form fields are taller. `Input`, its skeleton, the framed `Stepper` (`Stepper.Frame`) and its skeleton are
now 44 px tall on a phone and 40 px from the `md` width up (they were 36 px, the frame 44 px on a phone). On native they
are 44 px everywhere. Text size, corners, padding, buttons, the unframed `Stepper`, textareas, menus and tabs do not
change. A `className` height of yours still wins, but the library now sets two heights (`h-11 md:h-10`): `h-9` alone
replaces only the phone height, so the field is 36 px on a phone and 40 px from `md`. Write `h-9 md:h-9` to pin one height. Check your screens for fields that sat in a row beside 36 px
buttons: they are now 4 px taller.
