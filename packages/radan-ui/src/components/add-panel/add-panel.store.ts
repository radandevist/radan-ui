import { useSyncExternalStore } from 'react';

import type { AddPanelItem, AddPanelResult, AddPanelSearchFn, AddPanelSearchResult } from './add-panel.contract';

/** `saved`: everyone went in and the confirmation is leaving: nothing can be saved, asked or changed any more. */
export type Phase = 'choosing' | 'confirming' | 'saving' | 'saved';
/** `loading` before the first answer (and on « Try again »), `error` when the last search failed, else `ready`. */
export type ListStatus = 'loading' | 'ready' | 'error';

export type PanelState = {
	/** Kept across searches: the whole item, since a later search may not return it. Insertion order is the order of choice. The one source of « my choices », of their number and of the save. */
	choices: ReadonlyMap<string, AddPanelItem>;
	/** Why the server refused a chosen item, by id. */
	refusals: ReadonlyMap<string, string>;
	/** The list shows only the choices. */
	only: boolean;
	/** What the box holds. */
	query: string;
	/** The query of the answer on the list: it differs from `query` while the typing waits or the request is on its way. */
	asked: string;
	items: readonly AddPanelItem[];
	total: number;
	status: ListStatus;
	/** Everyone seen as already there, in any answer or by a save: never a choice, whatever search brings them back. */
	present: ReadonlySet<string>;
	phase: Phase;
	/** Closing was asked with choices not saved: the window « Leave without adding? » is open. */
	leaving: boolean;
	/** The last save rejected, after this many items had gone in: the confirmation says so. */
	failed: { added: number } | null;
	/** The last save ended partly refused, after this many items had gone in. */
	result: { added: number } | null;
	/** The panel is gone: a save still running must not close the next one. */
	ended: boolean;
};

const initial: PanelState = {
	choices: new Map(),
	refusals: new Map(),
	only: false,
	query: '',
	asked: '',
	items: [],
	total: 0,
	status: 'loading',
	present: new Set(),
	phase: 'choosing',
	leaving: false,
	failed: null,
	result: null,
	ended: false,
};

const without = (choices: ReadonlyMap<string, AddPanelItem>, ids: ReadonlySet<string>) =>
	new Map([...choices].filter(([id]) => !ids.has(id)));

/** Whether an item can be chosen: not already there, not unavailable. */
export const choosable = (item: AddPanelItem, present: ReadonlySet<string>) =>
	!item.present && item.unavailable === undefined && !present.has(item.id);

/** The items with the ones known to be there marked so, keeping the objects of the others. */
const marked = (items: readonly AddPanelItem[], present: ReadonlySet<string>) =>
	items.map((item) => (present.has(item.id) && !item.present ? { ...item, present: true } : item));

/**
 * The choices and the search live outside React state: a part subscribes to the one thing it shows (a row to « is mine
 * chosen », the footer to the count), so choosing one item renders that row, the chips and the footer, not the other rows.
 * The store also owns the search: the wait after typing, the request, its abort and the order of the answers, so what the
 * list shows is always the answer of one query, and `query` (the box) and `asked` (the answer) tell when it is late.
 */
export const createStore = () => {
	let state: PanelState = initial;
	const listeners = new Set<() => void>();
	let timer: ReturnType<typeof setTimeout> | undefined;
	let controller: AbortController | undefined;
	let token = 0;
	let closed = false;
	/** « Leave » was accepted: the close that follows (a navigation the app's router may block, and ask again) is not asked twice. */
	let accepted = false;
	/** The text of the search that is on its way and not yet answered or dropped. */
	let flying: string | undefined;
	const set = (patch: Partial<PanelState>) => {
		state = { ...state, ...patch };
		for (const listener of listeners) {
			listener();
		}
	};

	/** Nothing is waiting or on its way any more, and an answer that comes late is dropped. */
	const stop = () => {
		clearTimeout(timer);
		controller?.abort();
		controller = undefined;
		flying = undefined;
		token += 1;
	};

	const receive = (answer: AddPanelSearchResult, query: string) => {
		const present = new Set(state.present);
		for (const item of answer.items) {
			if (item.present) {
				present.add(item.id);
			}
		}
		// Someone who is there is not a choice: out of the choices and the refusals at once, whatever search showed them.
		// So is someone this answer says is unavailable, but he is not remembered: he may become possible again.
		const gone = new Set(present);
		// Not while a save is under way or after one that refused him: his reason stays until the person takes him back.
		for (const item of answer.items) {
			if (item.unavailable !== undefined && state.phase === 'choosing' && !state.refusals.has(item.id)) {
				gone.add(item.id);
			}
		}
		const choices = without(state.choices, gone);
		const refusals = new Map([...state.refusals].filter(([id]) => !gone.has(id)));
		set({
			items: marked(answer.items, present),
			total: answer.total,
			status: 'ready',
			asked: query,
			present,
			choices,
			refusals,
			only: state.only && choices.size > 0,
			result: refusals.size === 0 ? null : state.result,
		});
	};

	const run = async (find: AddPanelSearchFn, query: string, quiet: boolean) => {
		if (closed) {
			return;
		}
		controller?.abort();
		const mine = (token += 1);
		const own = new AbortController();
		controller = own;
		flying = query;
		try {
			const answer = await find(query, { signal: own.signal });
			if (mine === token) {
				flying = undefined;
				receive(answer, query);
			}
		} catch {
			if (mine === token) {
				flying = undefined;
				if (!quiet) {
					set({ status: 'error', asked: query });
				}
			}
		}
	};

	/** The box's text is on screen and answered: nothing to wait for. */
	const answered = () => state.status === 'ready' && state.query.trim() === state.asked.trim();

	/**
	 * THE invariant: the list is never pending without a search on its way (or about to start) for the text in the box.
	 * Every path that changes the box, or that stops a search, ends here. When the box is answered it only drops what is
	 * on its way for another text; else it (re)starts the search for the box: at once for an empty box, after `wait` otherwise.
	 */
	const settle = (find: AddPanelSearchFn, wait: number) => {
		clearTimeout(timer);
		if (answered()) {
			if (flying !== undefined && flying.trim() !== state.asked.trim()) {
				controller?.abort();
				controller = undefined;
				flying = undefined;
				token += 1;
			}
			return;
		}
		if (flying !== undefined && flying.trim() === state.query.trim()) {
			return;
		}
		stop();
		if (state.query.trim() === '' || wait <= 0) {
			void run(find, state.query, false);
		} else {
			timer = setTimeout(() => void run(find, state.query, false), wait);
		}
	};

	/**
	 * After a save: ask again for the text in the box, to see who is there now. Quietly when that text is already on screen
	 * (a failure then changes nothing); else the search the box was waiting for simply starts now, so it is never left behind.
	 */
	const refresh = (find: AddPanelSearchFn) => {
		if (closed || state.ended) {
			return;
		}
		const quiet = answered();
		stop();
		void run(find, state.query, quiet);
	};

	return {
		get: () => state,
		subscribe: (listener: () => void) => {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},
		stop,
		/** The panel closes: nothing runs for it any more, and nothing starts (a save that ends late does not search). */
		close: () => {
			stop();
			closed = true;
		},
		end: () => {
			stop();
			set({ ended: true });
		},
		revive: () => set({ ended: false }),
		/** The panel opened: the first search, for the empty box. */
		begin: (find: AddPanelSearchFn) => {
			closed = false;
			return run(find, state.query, false);
		},
		/** « Try again »: the box's text again, with the skeleton meanwhile. */
		retry: (find: AddPanelSearchFn) => {
			set({ status: 'loading' });
			return run(find, state.query, false);
		},
		/** Typing: the box changes at once, the search follows once the typing has paused (at once for an empty box). */
		type: (query: string, find: AddPanelSearchFn, wait: number) => {
			set({ query, only: false });
			settle(find, wait);
		},
		/** The confirmation is gone: after a full save, nobody just added stays chosen (the panel may be kept open). */
		finishSave: () =>
			state.phase === 'saved' &&
			set({ choices: new Map(), refusals: new Map(), only: false, result: null, phase: 'choosing' }),
		setOnly: (only: boolean) => set({ only: only && state.choices.size > 0 }),
		toggle: (item: AddPanelItem) => {
			accepted = false;
			if (!choosable(item, state.present) || state.phase !== 'choosing') {
				return;
			}
			const choices = new Map(state.choices);
			const refusals = new Map(state.refusals);
			if (choices.delete(item.id)) {
				refusals.delete(item.id);
			} else {
				choices.set(item.id, item);
			}
			set({
				choices,
				refusals,
				only: state.only && choices.size > 0,
				result: refusals.size === 0 ? null : state.result,
			});
		},
		chooseAll: () => {
			accepted = false;
			if (state.phase !== 'choosing') {
				return;
			}
			const choices = new Map(state.choices);
			for (const item of state.items) {
				if (choosable(item, state.present)) {
					choices.set(item.id, item);
				}
			}
			set({ choices });
		},
		clear: () => {
			accepted = false;
			if (state.phase === 'choosing') {
				set({ choices: new Map(), refusals: new Map(), only: false, result: null });
			}
		},
		/** Opens the confirmation when something is chosen. */
		ask: () => {
			accepted = false;
			if (state.phase === 'choosing' && state.choices.size > 0) {
				set({ phase: 'confirming', failed: null, result: null });
			}
		},
		back: () => state.phase === 'confirming' && set({ phase: 'choosing', failed: null }),
		/** Closing was asked: with something chosen it asks first and returns true. */
		askToLeave: (fromRequest = false) => {
			// « Leave » accepted is used once, and only by the router's request that follows it; any other close asks again.
			const skip = fromRequest && accepted;
			accepted = false;
			// Once everyone is saved there is nothing to lose: it closes without a question.
			const asked = !skip && state.phase !== 'saved' && state.choices.size > 0;
			if (asked) {
				set({ leaving: true });
			}
			return asked;
		},
		stay: () => set({ leaving: false }),
		/** « Leave » pressed: true once, so a double press closes once. */
		leave: () => {
			if (!state.leaving) {
				return false;
			}
			set({ leaving: false });
			accepted = true;
			return true;
		},
		/**
		 * Sends the choices in batches of `limit` at most, one after the other. What the server took leaves the choices and
		 * is marked as there; what it refused stays, with its reason. Resolves with how many were added and whether nothing
		 * is left (the panel can close).
		 */
		save: async (
			onSave: (batch: AddPanelItem[]) => Promise<AddPanelResult>,
			limit: number | undefined,
			find: AddPanelSearchFn,
			/** Called with how many went in, after the save and BEFORE the refresh: the app invalidates its cache here. */
			onAdded: (count: number) => void,
		) => {
			// Only the confirmation saves: a second press while it saves or leaves does nothing.
			if (state.phase !== 'confirming') {
				return { added: 0, done: false };
			}
			const all = [...state.choices.values()];
			const size = limit && limit > 0 ? Math.floor(limit) : Math.max(all.length, 1);
			const taken = new Set<string>();
			const refused = new Map<string, string>();
			let failed = false;
			set({ phase: 'saving', failed: null });
			// One batch after the other: the next waits for the answer of the last (a server that limits a save may also limit a burst).
			const send = async (from: number): Promise<void> => {
				if (from >= all.length) {
					return;
				}
				const batch = all.slice(from, from + size);
				const said = new Map((await onSave(batch))?.refused?.map((one): [string, string] => [one.id, one.reason]));
				for (const item of batch) {
					const reason = said.get(item.id);
					if (reason === undefined) {
						taken.add(item.id);
					} else {
						refused.set(item.id, reason);
					}
				}
				return send(from + size);
			};
			try {
				await send(0);
			} catch {
				failed = true;
			}
			const present = new Set([...state.present, ...taken]);
			const choices = without(state.choices, taken);
			const items = marked(state.items, present);
			if (!failed && choices.size === 0) {
				// Everything went in: the panel closes, and its closing clears it.
				set({ phase: 'saved', present, items });
				if (taken.size > 0) {
					onAdded(taken.size);
				}
				return { added: taken.size, done: true };
			}
			set({
				choices,
				refusals: refused,
				present,
				items,
				// What the server refused is what is left: show it, with its reasons.
				only: !failed && refused.size > 0,
				phase: failed ? 'confirming' : 'choosing',
				failed: failed ? { added: taken.size } : null,
				result: refused.size > 0 ? { added: taken.size } : null,
			});
			if (taken.size > 0) {
				onAdded(taken.size);
				refresh(find);
			}
			return { added: taken.size, done: false };
		},
	};
};

export type PanelStore = ReturnType<typeof createStore>;

/** Subscribes to one value of the state. `select` must return a primitive or a value that stays the same until it really changes. */
export const useSelect = <T>(store: PanelStore, select: (state: PanelState) => T): T =>
	useSyncExternalStore(
		store.subscribe,
		() => select(store.get()),
		() => select(initial),
	);
