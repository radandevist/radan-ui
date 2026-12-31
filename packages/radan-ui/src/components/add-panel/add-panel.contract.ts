import type { ReactNode } from 'react';

/** One thing that can be added: a member, a role, an organisation, an account. The word for it is yours. */
export type AddPanelItem = {
	/** Stable and unique in the whole result set: choices are kept by it across searches. */
	id: string;
	/** The first line. One line, cut with an ellipsis; long names are fine. */
	name: string;
	/** The second line (an e-mail address, a role). Cut too. */
	detail?: string;
	/** The picture on the left, in a 32 px round slot: an avatar, a logo, an icon. Leave it out for a text-only list. */
	picture?: ReactNode;
	/** Already there: the row stays in the list, greyed, with the « present » icon, and cannot be chosen. */
	present?: boolean;
	/**
	 * Cannot be chosen: the row is greyed like one that is there, with the « unavailable » sign, and is off: a press, the
	 * keyboard and « Choose all » skip it, it is not counted, and a screen reader hears it as disabled. The row keeps the
	 * same height as the others: say why in `detail`, in two or three words (« TikTok · Not possible yet »). Someone chosen
	 * who comes back unavailable at a later search leaves the choices, as one who is there does, unless a save has just
	 * refused him (his reason stays) or one is under way. `present` wins the sign.
	 */
	unavailable?: boolean;
};

/** One item the server did not accept, with the reason to show on its row in the place of its `detail`: short, in your words (« Refused · limit of 5 people reached »). */
export type AddPanelRefusal = { id: string; reason: string };

/** What `onSave` returns: nothing when every item was accepted, else the ones that were not. */
export type AddPanelResult = { refused?: AddPanelRefusal[] } | void;

/** What `search` answers: the items of the answered query, already cut by the server (the first 100, or the matches), and how many it matches in all. */
export type AddPanelSearchResult = {
	/** The items to show. Build them in `search`, once per answer: the panel keeps these objects until the next answer. */
	items: readonly AddPanelItem[];
	/** How many items the query matches in all, `items.length` or more. Beyond that, the list says to search for the others. */
	total: number;
};

/** The server search of the panel. Reject when it failed (the list shows its `Failed` part with the retry). */
export type AddPanelSearchFn = (query: string, options: { signal: AbortSignal }) => Promise<AddPanelSearchResult>;

/** The state and the data of the panel. The words come from its parts. */
export type AddPanelProps = {
	/** Whether the panel is open. */
	open: boolean;
	/** Called when the panel asks to open or close: Escape, the backdrop, the cross, Cancel, a swipe down, and after a full success (if your app ignores that one, the panel stays open with nothing chosen). It never asks to close while a save is running, and with choices not saved it asks « Leave without adding? » first, so it is called after « Leave ». */
	onOpenChange: (open: boolean) => void;
	/**
	 * For an app whose router blocks its own navigation (the open state is in the URL, the browser's Back is blocked while
	 * there are choices): give this object while a leave is requested (`blocker.state === 'blocked'`), nothing otherwise. The
	 * panel then asks its own « Leave without adding? » (same words, order and focus; Escape stays) and answers: `onLeave`
	 * to let the navigation go, `onStay` to reset it. With nothing chosen, or after a full save, it answers `onLeave` at
	 * once; while a save runs it answers `onStay`, as Escape does. The panel never imports a router and does not close
	 * itself on « Leave »: the navigation does. A request given while the panel is closed is not answered (its count of
	 * choices is 0 as soon as it closes); one given before it opens is answered once it is open.
	 */
	leaveRequest?: { onLeave: () => void; onStay: () => void };
	/**
	 * Searches on the server. The panel owns the query, the wait and the answers, so the items, the total, the loading and
	 * the error can never be out of step with the search box: it calls `search('')` when it opens, `search(text)` once
	 * the typing has stopped for `debounce` ms (at once for an empty box), again after a save (quietly, to refresh who is
	 * there), and on « Try again ». Resolve with the items and the total; reject when it failed. Honour `signal`: it is
	 * aborted when a newer search starts or the panel closes. The answer of an old search is never shown.
	 *
	 * The list does not follow your data while the panel is open: giving a new `search` function does not search again (so
	 * one rebuilt at each render is fine and makes no loop), and the total and who is there change only at the next search,
	 * which comes with the typing, « Try again » or a save. With a cache (TanStack Query): `qc.fetchQuery(options(query))`
	 * takes no signal, so an unused `signal` is fine (a late answer is dropped and stays in the cache); and invalidate in
	 * `onSaved`, which runs before the refresh, or the refresh reads the cache.
	 */
	search: AddPanelSearchFn;
	/**
	 * How long the typing must pause before `search` is called, in ms.
	 * @default 300
	 */
	debounce?: number;
	/**
	 * Called with how many items are chosen, each time it changes. Use it to guard your own navigation: the panel asks
	 * « Leave without adding? » itself for every way to close it, but a link of your app is not one of them.
	 */
	onChoicesChange?: (count: number) => void;
	/**
	 * What the server takes per save. Over it the panel sends several batches in a row, one `onSave` call each; it never
	 * sends a batch above it and never ends in an error for the size.
	 */
	limit?: number;
	/**
	 * Saves one batch. Resolve with `{ refused }` for the items the server did not take: they stay chosen with their reason.
	 * Reject when nothing could be saved: the confirmation stays open and says so.
	 */
	onSave: (batch: AddPanelItem[]) => Promise<AddPanelResult>;
	/** Called once a save ends, with how many items were added in all (also on a partial success), BEFORE the panel searches again: refresh your page, invalidate your cache and say it in a toast here. */
	onSaved?: (added: number) => void;
	/**
	 * The frame of the picture slot, in the rows and in the confirmation: a circle (a person) or a rounded square (an
	 * organisation's logo).
	 * @default 'circle'
	 */
	pictureFrame?: 'circle' | 'square';
	/** `AddPanel.Content`. */
	children: ReactNode;
};

/** The surface: a right drawer from `md`, a bottom sheet below. It holds the parts, top to bottom. */
export type AddPanelContentProps = {
	/** Extra classes. */
	className?: string;
	/** `AddPanel.Header`, `AddPanel.Search`, `AddPanel.Refused`, `AddPanel.Chosen`, `AddPanel.List`, `AddPanel.Footer`, `AddPanel.Confirm`. */
	children: ReactNode;
};

/** The title (`AddPanel.Title`) and the sentence under it (`AddPanel.Description`), with the cross from `md`. */
export type AddPanelHeaderProps = {
	/** The accessible name of the cross. On a phone it shows only to a keyboard, as the sheet's does. */
	closeLabel: string;
	/** `AddPanel.Title`, then `AddPanel.Description`. */
	children: ReactNode;
};

export type AddPanelTextProps = {
	/** Extra classes. */
	className?: string;
	/** The text. */
	children: ReactNode;
};

/** The search box. It keeps its own text, so typing is never held back by the list. */
export type AddPanelSearchProps = {
	/** The accessible name of the box. */
	label: string;
	/** A hint inside the empty box. */
	placeholder?: string;
	/** The text of the « clear » button at the right of the box. */
	clearLabel: string;
	/** Extra classes. */
	className?: string;
};

/**
 * The choices, on ONE line: up to three chips (two on a phone), then « +98 » that shows only the choices in the list, then
 * « Remove all ». The panel never grows with the choice.
 */
export type AddPanelChosenProps = {
	/** The accessible name of one chip: « Remove Mia Dupont ». The panel adds the item's `detail` after it (« Remove Mia Dupont, mia@example.com »), so do not put it in yours. A chip shows the detail instead of the name when two chosen items have the same name. */
	removeLabel: (item: AddPanelItem) => string;
	/** The accessible name of « +98 » after its text, which shows only the choices in the list and back: « Show my choices » gives « +98 Show my choices ». */
	showLabel: string;
	/** The text of « Remove all ». */
	clearLabel: string;
	/** What a screen reader hears when the number of choices changes: « 3 people chosen ». Also called for 0. */
	announce: (count: number) => string;
};

/** A note over the choices after a save that was partly refused. It shows nothing otherwise. */
export type AddPanelRefusedProps = {
	/** The tone in words, read before the message (« Warning »): colour is never the only signal. */
	label: string;
	/** « 97 people were added, 2 were refused. » The refused ones stay chosen with their reason. */
	message: (added: number, refused: number) => string;
};

/** The three icons at the end of a row, one per state of the row. */
export type AddPanelIcons = {
	/** At the end of a row that can be chosen (a person with a plus). */
	add: ReactNode;
	/** At the end of a row that is chosen, to take it back (a person with a minus). */
	remove: ReactNode;
	/** At the end of a row that is already there (a person with a check). */
	present: ReactNode;
	/** At the end of a row that cannot be chosen (a plain « not possible » sign). The library draws one when you give none. */
	unavailable?: ReactNode;
};

/** The list: a caption, the rows, the hint to search for the others, and the states (give the parts you need as children). */
export type AddPanelListProps = {
	/** The three icons at the end of a row. Plus and minus variants are your icon set's. */
	icons: AddPanelIcons;
	/** The accessible name of a row. It replaces the row's text for a screen reader: say the item, what tells two of them apart (the second line, an e-mail address: two people can share a name) and whether it is already there (« Jean Garcia, jean@example.com, already has this role »; the item says it with `item.present`). A chosen row is `aria-pressed`: do not say it here. */
	itemLabel: (item: AddPanelItem) => string;
	/**
	 * The text of a row with the part that matches the search marked. The default marks it with `mark`, ignoring case and
	 * accents; give your own to change it, or `(text) => text` for none. It marks the query of the answer on the screen. Rows are drawn again when their item, their name (`itemLabel`) or the match changes: give the function when the panel mounts, a change of the function alone does not redraw them.
	 */
	highlight?: (text: string, query: string) => ReactNode;
	/** The caption without a search: « First 100 people out of 230 ». */
	caption: (shown: number, total: number) => string;
	/** The caption with a search: « 12 people found ». */
	resultsCaption: (found: number) => string;
	/** The caption when only the choices are shown: « My choices ». */
	choicesCaption: string;
	/** « Choose all »: the items shown (the first 100, or the results). Hidden when none is left to choose. */
	chooseAllLabel: string;
	/** « Back to the list », at the place of « Choose all » while only the choices are shown. */
	backLabel: string;
	/** The line at the end when the server holds more than it sent: « Search a name to find the other 130 ». */
	moreHint: (rest: number) => string;
	/** What a screen reader says while the rows load. Translate it in your app. */
	loadingLabel: string;
	/** `AddPanel.List.Empty`, `.NoResult` (put `.ClearSearch` in it if you want the button), `.Failed` (with `.Retry` in it): the parts for the states. */
	children?: ReactNode;
};

/** A state of the list. It shows its children, centred, only in its state. */
export type AddPanelStateProps = {
	/** The title and the sentence, and an action if there is one (`AddPanel.List.ClearSearch`, `AddPanel.List.Retry`). */
	children: ReactNode;
};

/** The button that retries the search, for the failed state: « Try again ». It searches the box's text again. */
export type AddPanelRetryProps = {
	/** Its text. */
	children: ReactNode;
};

/** The button that empties the search, for the no-result state: « Clear the search ». It puts the focus back in the box. */
export type AddPanelClearSearchProps = {
	/** Its text. */
	children: ReactNode;
};

/** The buttons at the bottom. Nothing is saved before the confirmation. */
export type AddPanelFooterProps = {
	/** « Cancel ». */
	cancelLabel: string;
	/** « Add 3 people »; also called for 0 (the button is then off). */
	addLabel: (count: number) => string;
};

/** The confirmation dialog: names what will be added, then saves. It keeps its size; the list scrolls inside. It also holds the question asked before leaving with choices not saved. */
export type AddPanelConfirmProps = {
	/** « Give the Editor role to 99 people? » The figure belongs in it. `items` are the chosen items in the order shown (read-only), as they were when chosen. Also called with no item while the window is closed. */
	title: (count: number, items: readonly AddPanelItem[]) => string;
	/** One sentence under the title. `items` as for `title`: say something true about them (« Some of these accounts cannot publish yet »). */
	description: (count: number, items: readonly AddPanelItem[]) => string;
	/** « Back »: closes the confirmation, the choices stay. */
	backLabel: string;
	/** « Add 99 people »: shows progress while it saves; nothing closes. */
	confirmLabel: (count: number) => string;
	/** Shown when `onSave` rejects, with how many items had gone in before (0 when none): « Nothing could be saved. » or « 40 were added, the others could not be. Try again. » */
	failedMessage: (added: number) => string;
	/** The title of the question asked when the panel is closed with choices not saved: « Leave without adding? » */
	leaveTitle: string;
	/** Under it, what is lost: « 99 people will not be added. » */
	leaveDescription: (count: number) => string;
	/** « Stay »: closes the question, the choices stay. */
	stayLabel: string;
	/** « Leave »: closes the panel and drops the choices. */
	leaveLabel: string;
};

/** The grey rows shown while the search loads. */
export type AddPanelSkeletonProps = {
	/** What a screen reader says while it loads. Translate it in your app. */
	label?: string;
	/**
	 * How many rows.
	 * @default 8
	 */
	rows?: number;
};
