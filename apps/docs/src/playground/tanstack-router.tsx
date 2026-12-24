import { directionOf } from '@radandevist/radan-ui/page-transition';

import { definePlayground, text } from './kit';

const key = 'createPageTransitions.screenParams';
const names = (v: string) =>
	v
		.split(',')
		.map((x) => x.trim())
		.filter(Boolean);
const verdict = { push: 'Push: the new screen slides over the old one.', back: 'Back.', fade: 'Fade.' };

// What the transition core does with the two places the adapter builds from the router (`directionOf`).
const Example = ({ screenParams }: { screenParams: string[] }) => {
	const screen = screenParams.includes('section') ? 'section=profile' : undefined;
	const direction = directionOf(
		{ path: '/settings', index: 1, overlay: false },
		{ path: '/settings', index: 2, overlay: false, screen },
	);
	return (
		<div className="w-full max-w-sm text-[15px]">
			<p>
				From <code className="font-mono">/settings</code> to{' '}
				<code className="font-mono">/settings?section=profile</code>
			</p>
			<p className="mt-2 font-medium">{direction ? verdict[direction] : 'No transition: it is the same screen.'}</p>
		</div>
	);
};

export default definePlayground({
	controls: { [key]: text('section') },
	noNative:
		'It binds the transitions to TanStack Router, a web router. On a phone, give PageStack the key and the direction of your own navigation',
	view: (v) => <Example screenParams={names(String(v[key]))} />,
	code: (v) => {
		const list = names(String(v[key]));
		const options = list.length > 0 ? `{ screenParams: [${list.map((x) => `'${x}'`).join(', ')}] }` : '';
		return [
			"import { createPageTransitions } from '@radandevist/radan-ui/page-transition-tanstack-router';",
			'',
			`const pageTransitions = createPageTransitions(${options});`,
			'const router = createRouter({ routeTree, ...pageTransitions.routerOptions });',
			'pageTransitions.install(router);',
		].join('\n');
	},
});
