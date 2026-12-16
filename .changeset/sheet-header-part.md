---
'@radandevist/radan-ui': minor
---

New `Sheet.Header` part (web and native): the title row and the description stay on top while the rest of the sheet scrolls. On the web it is sticky; on native it is drawn above the scroll view, next to the handle. The whole header is one swipe zone: a pull down anywhere in it closes the sheet (native: past a 4 px slop when it starts on a control), and its ✕ keeps its tap. `ResponsiveMenu` puts its title and subtitle there. `Title` / `Description` outside a header still work and scroll with the body. Make it a direct child of `Sheet.Content`: on native a deeper one scrolls in place, with a dev warning.
