// Every class is a static literal (Tailwind reads the source); never build one with `${}`.

/** Underline bar: the page's main content. */
export const underlineList =
	'flex items-end gap-1 overflow-x-auto whitespace-nowrap border-b border-border [scrollbar-width:none] [&::-webkit-scrollbar]:hidden';

/** Underline tab geometry (44 px on a phone, 36 px from md): the skeleton draws the same box. */
export const underlineBox = '-mb-px flex h-11 items-center gap-2 border-b-2 border-transparent px-3 text-sm md:h-9';

export const underlineTab =
	underlineBox +
	' cursor-pointer whitespace-nowrap text-muted-foreground data-active:border-foreground data-active:font-medium data-active:text-foreground [&_svg]:size-4 [&_svg]:shrink-0';

/** Segmented bar: a 12 px secondary track inside a closed surface. */
export const segmentedList =
	'flex h-auto w-full justify-start gap-0.5 overflow-x-auto rounded-card-body bg-secondary p-[3px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden';

/** Segmented tab geometry (40 px on a phone, 30 px from md). */
export const segmentedBox =
	'flex h-10 flex-[1_0_auto] items-center justify-center gap-1.5 rounded-[9px] px-3 text-[13px] md:h-[30px]';

export const segmentedTab =
	segmentedBox +
	' relative cursor-pointer whitespace-nowrap border border-transparent font-medium text-muted-foreground transition-all disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-active:bg-background data-active:text-foreground data-active:shadow-[var(--radan-ui-effect-raised-control)] dark:data-active:border-transparent dark:data-active:bg-background [&_svg]:pointer-events-none [&_svg]:size-[15px] [&_svg]:shrink-0';

/** The count: a 20 px pill after an underline label, plain muted text after a segmented one. */
export const underlineCount =
	'flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-secondary px-1.5 text-[11.5px] font-medium tabular-nums text-muted-foreground';
export const segmentedCount = 'text-xs font-normal tabular-nums text-muted-foreground';

export const tabsRoot = 'flex flex-col gap-2';
export const tabsPanel = 'flex-1 outline-none';
