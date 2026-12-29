---
'@radandevist/radan-ui': minor
---

`AddPanel` takes `leaveRequest` for an application whose router blocks its own navigation (the open state is in the URL and the browser's Back is blocked while there are choices). Give `{ onLeave, onStay }` while a leave is requested (`blocker.state === 'blocked'` with `onLeave: blocker.proceed`, `onStay: blocker.reset`) and nothing otherwise: the panel shows its own « Leave without adding? » window (same words, order and focus, Escape stays) and answers. With nothing chosen, or after a full save, it answers `onLeave` at once; while a save runs it answers `onStay`, as Escape does. The panel imports no router and does not close itself on « Leave ». « Leave » is remembered once, for the router's request that follows it, so a router that also blocks the panel's own close does not ask the question twice. A request given while the panel is closed is not answered.
