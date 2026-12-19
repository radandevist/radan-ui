---
'@radandevist/radan-ui': minor
---

Breaking look: form fields are taller. `Input`, its skeleton, the framed `Stepper` (`Stepper.Frame`) and its skeleton are
now 44 px tall on a phone and 40 px from the `md` width up (they were 36 px, the frame 44 px on a phone). On native they
are 44 px everywhere. Text size, corners, padding, buttons, the unframed `Stepper`, textareas, menus and tabs do not
change. The
library now sets two heights (`h-11 md:h-10`), so a height class of yours replaces only its own half: `h-9` alone gives
36 px on a phone and still 40 px from `md`, and so does `max-md:h-9`. Write `h-9 md:h-9` to pin one height. Check your
screens for fields in a row beside 36 px buttons, and for your own controls drawn like a field (a select trigger, a date
field): they do not follow by themselves.
