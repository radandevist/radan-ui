import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import type { AddPanelItem, AddPanelSearchFn } from './add-panel.contract';
import { createStore } from './add-panel.store';

// The invariant: the list is never pending (the answer is for another text than the box holds) without a search on its
// way, or about to start, for the text in the box. Driven by random sequences of typing, erasing, saving, retrying,
// closing and slow, late or failed answers; at every step, and once everything has been answered, however late.

type Call = { query: string; signal: AbortSignal; done: boolean; resolve: () => void; reject: () => void };

const people: AddPanelItem[] = ['mia', 'hugo', 'zoe', 'jean', 'lina'].map((name) => ({ id: name, name }));
const texts = ['', ' ', 'm', 'mi', 'mia', 'z', 'zoe', 'x'];

/** A small deterministic random source. */
const seeded = (start: number) => {
	let seed = start;
	return () => {
		seed = (seed * 1664525 + 1013904223) % 4294967296;
		return seed / 4294967296;
	};
};

let calls: Call[] = [];
const find: AddPanelSearchFn = (query, { signal }) =>
	new Promise((resolve, reject) => {
		const call: Call = {
			query,
			signal,
			done: false,
			resolve: () => {
				call.done = true;
				resolve({ items: people.filter((item) => item.name.includes(query.trim())), total: 5 });
			},
			reject: () => {
				call.done = true;
				reject(new Error('down'));
			},
		};
		calls.push(call);
	});

beforeEach(() => {
	vi.useFakeTimers();
	calls = [];
});
afterEach(() => vi.useRealTimers());

const pendingOf = (store: ReturnType<typeof createStore>) => {
	const state = store.get();
	return state.query.trim() !== state.asked.trim() && state.status !== 'error';
};
/** What is on its way for the text in the box: a timer, or a search that is not aborted nor answered. */
const onItsWay = (store: ReturnType<typeof createStore>) =>
	vi.getTimerCount() > 0 ||
	calls.some((call) => !call.done && !call.signal.aborted && call.query.trim() === store.get().query.trim());

test.each(Array.from({ length: 400 }, (_, seed) => seed))(
	'random sequence %i: never pending without a search for the text in the box, and settled once answered',
	async (seed) => {
		const random = seeded(seed + 1);
		const pick = <T>(list: readonly T[]) => list.at(Math.floor(random() * list.length));
		const store = createStore();
		const saves: Array<() => void> = [];
		const onSave = vi.fn<() => Promise<{ refused?: { id: string; reason: string }[] }>>(
			() =>
				new Promise<{ refused?: { id: string; reason: string }[] }>((resolve) => {
					saves.push(() => resolve(random() < 0.5 ? {} : { refused: [{ id: 'zoe', reason: 'no' }] }));
				}),
		);
		void store.begin(find);
		let closed = false;
		const stuck: string[] = [];
		for (let step = 0; step < 14 && !closed; step++) {
			const move = pick([
				'type',
				'type',
				'type',
				'erase',
				'save',
				'retry',
				'answer',
				'answer',
				'late',
				'fail',
				'tick',
				'close',
			]);
			if (move === 'type') {
				store.type(pick(texts) ?? '', find, 300);
			} else if (move === 'erase') {
				store.type('', find, 300);
			} else if (move === 'save') {
				const free = store.get().items.find((item) => !item.present);
				if (free && store.get().phase === 'choosing') {
					store.toggle(free);
					store.toggle({ id: 'zoe', name: 'zoe' });
					store.ask();
					void store.save(onSave, undefined, find, () => undefined);
				}
			} else if (move === 'retry') {
				if (store.get().status === 'error') {
					void store.retry(find);
				}
			} else if (move === 'answer') {
				const call = pick(calls.filter((one) => !one.done));
				await vi.waitFor(() => undefined);
				call?.resolve();
			} else if (move === 'late') {
				// An answer to a search that was aborted, coming late.
				pick(calls.filter((one) => !one.done && one.signal.aborted))?.resolve();
			} else if (move === 'fail') {
				pick(calls.filter((one) => !one.done))?.reject();
			} else if (move === 'tick') {
				vi.advanceTimersByTime(pick([50, 300, 1000]) ?? 50);
				for (const finish of saves.splice(0)) {
					finish();
				}
			} else {
				store.close();
				closed = true;
			}
			await Promise.resolve();
			await Promise.resolve();
			if (!closed && pendingOf(store) && !onItsWay(store)) {
				stuck.push(`step ${step} ${move}: pending with nothing on its way (query "${store.get().query}")`);
			}
		}
		expect(stuck).toEqual([]);
		if (closed) {
			return;
		}
		// Everything is answered, however late: the list must be settled.
		for (let round = 0; round < 6; round++) {
			vi.advanceTimersByTime(1000);
			for (const finish of saves.splice(0)) {
				finish();
			}
			for (const call of calls.filter((one) => !one.done)) {
				call.resolve();
			}
			await Promise.resolve();
			await Promise.resolve();
			await Promise.resolve();
		}
		const state = store.get();
		expect(
			pendingOf(store),
			`settled: asked "${state.asked}" for the box "${state.query}", status ${state.status}`,
		).toBe(false);
		expect(state.status === 'loading' && state.query === state.asked).toBe(false);
		expect(state.status).not.toBe('loading');
	},
);
