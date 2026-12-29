---
'@radandevist/radan-ui': patch
---

A finger that stops before it lets go is no longer a flick: the edge swipe that opens the menu and the drag that closes a sheet or a drawer ignore the speed when the last move is older than 100 ms, so only the distance decides. The first move after the touch no longer gives an absurd speed, on the web and on native.
