// Classes valid on both platforms: no hover:, focus-visible: or color-mix() here (platform states live in each file).
// A phone list for table data: one bordered frame, a hairline between the rows. Each row is a wrapping flex row: the title
// takes the room (`flex-1`, cut with an ellipsis) but keeps at least 128 px: a status too wide for that goes under it. The
// status never shrinks, the details fill a line of their own.
// Native (react-native-css): no child selectors (`divide-y`), no `truncate`, no text inheritance from a View, `flex` is a
// column. So `record-list.native.tsx` adds `flex-row`, cuts with `numberOfLines`, draws `recordListNativeDivider` between
// the rows, and every Text states its own size and line height in px (a spacing `leading-5` is multiplied by the font size).

/** The frame: the library's card radius and hairline, clipping the rows' hover / pressed fill to the corners. */
export const recordList = 'flex flex-col overflow-hidden rounded-card border border-border bg-background';
/** Web: the hairline between rows. */
export const recordListDivided = 'divide-y divide-border';
/** Native: the hairline between two rows. */
export const recordListNativeDivider = 'h-px bg-border';
/** The row's box (static row, pressable button, skeleton): 14 px sides, 12 px above and below, at least a 44 px target. */
export const recordListItem = 'flex min-h-11 w-full min-w-0 flex-wrap items-center gap-x-3 gap-y-0.5 px-3.5 py-3';
/** A row with a lead or an action: they stand beside the row's own box, which takes the room left. */
export const recordListSlotted = 'flex w-full items-center';
export const recordListItemBeside = 'w-auto flex-1';
/** The lead: on the row's 14 px side, before the content. */
export const recordListLead = 'shrink-0 items-center justify-center pl-3.5';
/** The action: 6 px from the frame, so the icon of a 44 px button sits on the row's 14 px side or close to it. */
export const recordListAction = 'shrink-0 items-center justify-center pr-1.5';
/** The default bones: a checkbox, an icon button. */
export const recordListLeadBone = 'size-4 rounded-sm';
export const recordListActionBone = 'size-8 rounded-control';
/** Native: the pressed feedback (the web's hover). */
export const recordListNativePressed = 'active:bg-secondary';
/** The title: 15 px semibold, one line. `py-0.5` makes its line as tall as a 24 px status pill, so rows keep one height. */
export const recordListTitle = 'min-w-32 flex-1 py-0.5 text-[15px] font-semibold text-foreground';
/** The title's 20 px line (web: `leading-5`; native states it in px). */
export const recordListTitleLeading = 'leading-5';
export const recordListNativeTitleLeading = 'leading-[20px]';
/** The status: whatever the app puts there (a pill), never shrunk nor cut; only one wider than the row is held to it. */
export const recordListStatus = 'max-w-full shrink-0';
/** A status given as plain text. */
export const recordListStatusText = 'text-[13px] text-foreground';
/** The details: a full line, 13 px muted, up to two lines. */
export const recordListDetails = 'w-full min-w-0 text-[13px] text-muted-foreground';
export const recordListDetailsLeading = 'leading-5';
export const recordListNativeDetailsLeading = 'leading-[20px]';
