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
	/** The last save rejected: the confirmation says so. */
	failed: boolean;
	/** The last save ended partly refused. */
	result: { added: number; refused: number } | null;
};

const initial: PanelState = {
	choices: new Map(),
	refusals: new Map(),
	only: false,
	query: '',
	phase: 'choosing',
	failed: false,
	result: null,
};

/**
 * The choices live outside React state: a part subscribes to the one thing it shows (a row to « is mine chosen », the
 * footer to the count), so choosing one item renders that row, the chips and the footer, not the other rows.
 */
export const createStore = () => {
	let state = initial;
	const listeners = new Set<() => void>();
	const set = (patch: Partial<PanelState>) => {
		state = { ...state, ...patch };
		for (const listener of listeners) {
			listener();
		}
	};
	const without = (choices: ReadonlyMap<string, AddPanelItem>, ids: ReadonlySet<string>) =>
		new Map([...choices].filter(([id]) => !ids.has(id)));

	return {
		get: () => state,
		subscribe: (listener: () => void) => {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},
		reset: () => set(initial),
		setQuery: (query: string) => set({ query, only: false }),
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
			set({ choices, refusals, only: state.only && choices.size > 0 });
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
		ask: () => state.choices.size > 0 && set({ phase: 'confirming', failed: false, result: null }),
		back: () => state.phase === 'confirming' && set({ phase: 'choosing', failed: false }),
		/**
		 * Sends the choices in batches of `limit` at most, one after the other. What the server took leaves the choices; what it
		 * refused stays, with its reason. Resolves with how many were added and whether nothing is left (the panel can close).
		 */
		save: async (onSave: (batch: AddPanelItem[]) => Promise<AddPanelResult>, limit?: number) => {
			const all = [...state.choices.values()];
			const size = limit && limit > 0 ? Math.floor(limit) : Math.max(all.length, 1);
			const taken = new Set<string>();
			const refused = new Map<string, string>();
			let failed = false;
			set({ phase: 'saving', failed: false });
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
			const choices = without(state.choices, taken);
			if (!failed && choices.size === 0) {
				// Everything went in: the panel closes, and keeps what it shows until its exit has played (`reset` then).
				set({ phase: 'choosing' });
				return { added: taken.size, done: true };
			}
			set({
				choices,
				refusals: refused,
				only: false,
				phase: failed ? 'confirming' : 'choosing',
				failed,
				result: refused.size > 0 ? { added: taken.size, refused: refused.size } : null,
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
