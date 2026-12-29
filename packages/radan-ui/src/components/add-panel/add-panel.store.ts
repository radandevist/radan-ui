import { useSyncExternalStore } from 'react';

import type { AddPanelItem, AddPanelResult } from './add-panel.contract';

export type Phase = 'choosing' | 'confirming' | 'saving';

export type PanelState = {
	/** Kept across searches: the whole item, since a later search may not return it. Insertion order is the order of choice. */
	choices: ReadonlyMap<string, AddPanelItem>;
	/** Why the server refused a chosen item, by id. */
	refusals: ReadonlyMap<string, string>;
	/** The list shows only the choices. */
	only: boolean;
	query: string;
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
	phase: 'choosing',
	leaving: false,
	failed: null,
	result: null,
	ended: false,
};

/** The choices that are still to add: someone who is there since the last items is not one of them. */
export const liveOf = (choices: ReadonlyMap<string, AddPanelItem>, present: ReadonlySet<string>) =>
	[...choices.values()].filter((item) => !present.has(item.id));

const without = (choices: ReadonlyMap<string, AddPanelItem>, ids: ReadonlySet<string>) =>
	new Map([...choices].filter(([id]) => !ids.has(id)));

/**
 * The choices live outside React state: a part subscribes to the one thing it shows (a row to « is mine chosen », the
 * footer to the count), so choosing one item renders that row, the chips and the footer, not the other rows.
 */
export const createStore = (query = '') => {
	let state: PanelState = { ...initial, query };
	const listeners = new Set<() => void>();
	const set = (patch: Partial<PanelState>) => {
		state = { ...state, ...patch };
		for (const listener of listeners) {
			listener();
		}
	};

	return {
		get: () => state,
		subscribe: (listener: () => void) => {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},
		end: () => set({ ended: true }),
		revive: () => set({ ended: false }),
		setQuery: (next: string) => set({ query: next, only: false }),
		setOnly: (only: boolean) => set({ only: only && state.choices.size > 0 }),
		toggle: (item: AddPanelItem) => {
			if (item.present || state.phase !== 'choosing') {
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
		chooseAll: (items: readonly AddPanelItem[]) => {
			const choices = new Map(state.choices);
			for (const item of items) {
				if (!item.present) {
					choices.set(item.id, item);
				}
			}
			set({ choices });
		},
		clear: () => set({ choices: new Map(), refusals: new Map(), only: false, result: null }),
		/** Opens the confirmation when something is left to add; the ones that are there since are dropped from the choices. */
		ask: (present: ReadonlySet<string>) => {
			const choices = without(state.choices, present);
			if (choices.size > 0) {
				set({ choices, phase: 'confirming', failed: null, result: null });
			}
		},
		back: () => state.phase === 'confirming' && set({ phase: 'choosing', failed: null }),
		/** Closing was asked: with something to add it asks first and returns true. */
		askToLeave: (present: ReadonlySet<string>) => {
			const asked = liveOf(state.choices, present).length > 0;
			if (asked) {
				set({ leaving: true });
			}
			return asked;
		},
		stay: () => set({ leaving: false }),
		/**
		 * Sends the choices in batches of `limit` at most, one after the other. What the server took leaves the choices; what it
		 * refused stays, with its reason. Resolves with how many were added and whether nothing is left (the panel can close).
		 */
		save: async (
			onSave: (batch: AddPanelItem[]) => Promise<AddPanelResult>,
			limit: number | undefined,
			present: ReadonlySet<string>,
		) => {
			const all = liveOf(state.choices, present);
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
			const choices = without(without(state.choices, taken), present);
			if (!failed && choices.size === 0) {
				// Everything went in: the panel closes (a new opening starts from a new store).
				set({ phase: 'choosing' });
				return { added: taken.size, done: true };
			}
			set({
				choices,
				refusals: refused,
				// What the server refused is what is left: show it, with its reasons.
				only: !failed && refused.size > 0,
				phase: failed ? 'confirming' : 'choosing',
				failed: failed ? { added: taken.size } : null,
				result: refused.size > 0 ? { added: taken.size } : null,
			});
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
