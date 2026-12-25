import { BoneRegion } from '@radandevist/radan-ui/bone-region';
import { BoneText } from '@radandevist/radan-ui/bone-text';
import { Button } from '@radandevist/radan-ui/button';
import { isLoadTimeout, withLoadTimeout } from '@radandevist/radan-ui/load-guard';
import { useEffect, useRef, useState } from 'react';

import { definePlayground, pick, type Values } from './kit';

const answers = 'answers after 2 seconds';
const never = 'never answers';

// A fake server: it answers after 2 s, or it never does. It stops when the guard aborts the call.
const server =
	(replies: boolean): typeof fetch =>
	(_input, init) =>
		new Promise((resolve, reject) => {
			const timer = replies ? setTimeout(() => resolve(new Response('ok')), 2000) : undefined;
			init?.signal?.addEventListener('abort', () => {
				clearTimeout(timer);
				reject(new DOMException('Aborted', 'AbortError'));
			});
		});

type State = 'idle' | 'loading' | 'done' | 'failed';
const says = {
	idle: 'Press the button to load.',
	loading: '',
	done: '3 pickups loaded.',
	failed: 'This took too long: the guard stopped the call with the error load_timeout.',
};

const Example = ({ v }: { v: Values }) => {
	const [state, setState] = useState<State>('idle');
	// A new press, or leaving the page, makes the answer of the call before it useless.
	const run = useRef(0);
	useEffect(() => () => void run.current++, []);
	const load = async () => {
		const mine = ++run.current;
		setState('loading');
		const guarded = withLoadTimeout(server(v.server === answers), {
			isLoaderCall: () => true,
			limitMs: Number(v['withLoadTimeout.limitMs']),
		});
		const finish = (next: State) => {
			if (mine === run.current) {
				setState(next);
			}
		};
		try {
			await guarded('/api/pickups');
			finish('done');
		} catch (error) {
			finish(isLoadTimeout(error) ? 'failed' : 'idle');
		}
	};
	return (
		<div className="w-full max-w-xs">
			<Button loading={state === 'loading'} onPress={load}>
				Load the pickups
			</Button>
			<div className="mt-4 min-h-14 text-[15px]">
				{state === 'loading' ? (
					<BoneRegion>
						<BoneText lines={2} />
					</BoneRegion>
				) : (
					<p role="status">{says[state]}</p>
				)}
			</div>
		</div>
	);
};

export default definePlayground({
	picker: { key: 'server', label: 'The server', start: answers, values: [answers, never] },
	controls: { 'withLoadTimeout.limitMs': pick('3000', '1000', '3000', '5000', '20000') },
	view: (v) => <Example key={`${v.server}${v['withLoadTimeout.limitMs']}`} v={v} />,
	code: (v) => {
		const limit = String(v['withLoadTimeout.limitMs']) === '20000' ? '' : `, limitMs: ${v['withLoadTimeout.limitMs']}`;
		return [
			"import { isLoadTimeout, withLoadTimeout } from '@radandevist/radan-ui/load-guard';",
			'',
			`const guarded = withLoadTimeout(fetch, { isLoaderCall: () => true${limit} });`,
			'',
			'try {',
			"  await guarded('/api/pickups');",
			'  showPickups();',
			'} catch (error) {',
			'  if (isLoadTimeout(error)) showTooSlow();',
			'}',
		].join('\n');
	},
});
