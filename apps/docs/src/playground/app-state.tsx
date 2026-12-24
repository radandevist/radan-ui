import {
	EmptyState,
	ErrorState,
	ForbiddenState,
	LoadErrorState,
	NotFoundState,
	OfflineState,
	ServerErrorState,
} from '@radandevist/radan-ui/app-state';
import { Button } from '@radandevist/radan-ui/button';
import type { ReactNode } from 'react';

import { bool, definePlayground, oneOf, pick } from './kit';

type Icon = (props: { className?: string; stroke?: number }) => ReactNode;
/** A 24-viewBox stroke icon, the shape every state takes. */
const icon = (d: string): Icon => {
	const StateGlyph = ({ className, stroke = 2 }: { className?: string; stroke?: number }) => (
		<svg
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth={stroke}
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden
			className={className}
		>
			<path d={d} />
		</svg>
	);
	return StateGlyph;
};
const Truck = icon('M10 17h4V5H2v12h3m10 0h-1m1-8h4l3 4v4h-2m-5 0a2 2 0 1 1-4 0m-5 0a2 2 0 1 1-4 0');
const Inbox = icon('M4 13l3-8h10l3 8v6H4zM4 13h5l1 2h4l1-2h5');

const screens = [
	'NotFoundState',
	'ForbiddenState',
	'ServerErrorState',
	'LoadErrorState',
	'OfflineState',
	'ErrorState',
	'EmptyState',
] as const;
type Screen = Exclude<(typeof screens)[number], 'EmptyState'>;
const tones = ['info', 'neutral', 'warning', 'danger'] as const;
const sizes = ['default', 'compact'] as const;

const text = {
	NotFoundState: ['Page not found', 'The link may be wrong, or it no longer exists.'],
	ForbiddenState: ['Access denied', 'Your account cannot open this page.'],
	ServerErrorState: ['The server stopped', 'It could not finish your request. Try again in a moment.'],
	LoadErrorState: ['Loading failed', 'The data did not arrive. Check your connection and try again.'],
	OfflineState: ['No connection', 'The page loads again when the network is back.'],
	ErrorState: ['Delivery failed', 'The truck did not reach the shop. Call the forwarder.'],
} satisfies Record<Screen, [string, string]>;
// Which buttons each screen offers: a 404 and a 403 offer the way back only.
const buttons = {
	NotFoundState: ['back'],
	ForbiddenState: ['back'],
	ServerErrorState: ['retry', 'back'],
	LoadErrorState: ['retry', 'back'],
	OfflineState: ['retry'],
	ErrorState: ['retry', 'back'],
} satisfies Record<Screen, string[]>;
// What `Details` shows for each screen: the technical reason, for support.
const details = {
	NotFoundState: '404 /orders/1042 not found',
	ForbiddenState: '403 role "viewer" cannot open /settings',
	ServerErrorState: '500 Internal Server Error',
	LoadErrorState: 'GET /api/orders failed: timeout after 10 s',
	OfflineState: 'navigator.onLine is false',
	ErrorState: 'Forwarder API: 502 Bad Gateway',
} satisfies Record<Screen, string>;
const parts = { NotFoundState, ForbiddenState, ServerErrorState, LoadErrorState, OfflineState, ErrorState };

export default definePlayground({
	picker: { key: '$screen', label: 'Screen', start: 'ErrorState', values: [...screens] },
	controls: {
		'ErrorState.Pictogram.tone': pick('info', ...tones),
		'ErrorState.Details': bool(),
		'EmptyState.size': pick('default', ...sizes),
	},
	onlyWhen: {
		'ErrorState.Pictogram.tone': (v) => v.$screen === 'ErrorState',
		'ErrorState.Details': (v) => v.$screen !== 'EmptyState',
		'EmptyState.size': (v) => v.$screen === 'EmptyState',
	},
	view: (v) => {
		const screen = oneOf(screens, v.$screen);
		if (screen === 'EmptyState') {
			return (
				<EmptyState size={oneOf(sizes, v['EmptyState.size'])}>
					<EmptyState.Pictogram icon={Inbox} />
					<EmptyState.Title render={<h3 />}>No orders yet</EmptyState.Title>
					<EmptyState.Text>Orders appear here once they are saved.</EmptyState.Text>
					<EmptyState.Actions>
						<Button>New order</Button>
					</EmptyState.Actions>
				</EmptyState>
			);
		}
		const State = parts[screen];
		const [title, sentence] = text[screen];
		return (
			<State className="min-h-0 py-2">
				{screen === 'ErrorState' && (
					<ErrorState.Pictogram icon={Truck} tone={oneOf(tones, v['ErrorState.Pictogram.tone'])} />
				)}
				<State.Title render={<h3 />}>{title}</State.Title>
				<State.Description>{sentence}</State.Description>
				<State.Actions>
					{buttons[screen].includes('retry') && <Button>Try again</Button>}
					{buttons[screen].includes('back') && <Button variant="outline">Back to home</Button>}
				</State.Actions>
				{v['ErrorState.Details'] === true && <State.Details label="Technical details">{details[screen]}</State.Details>}
			</State>
		);
	},
	code: (v, attrs) => {
		const screen = oneOf(screens, v.$screen);
		if (screen === 'EmptyState') {
			return [
				"import { EmptyState } from '@radandevist/radan-ui/app-state';",
				"import { Button } from '@radandevist/radan-ui/button';",
				'',
				`<EmptyState${attrs(['EmptyState.size'])}>`,
				'  <EmptyState.Pictogram icon={InboxIcon} />',
				'  <EmptyState.Title>No orders yet</EmptyState.Title>',
				'  <EmptyState.Text>Orders appear here once they are saved.</EmptyState.Text>',
				'  <EmptyState.Actions>',
				'    <Button onPress={create}>New order</Button>',
				'  </EmptyState.Actions>',
				'</EmptyState>',
			].join('\n');
		}
		const [title, sentence] = text[screen];
		return [
			`import { ${screen} } from '@radandevist/radan-ui/app-state';`,
			"import { Button } from '@radandevist/radan-ui/button';",
			'',
			`<${screen}>`,
			...(screen === 'ErrorState'
				? [`  <ErrorState.Pictogram icon={TruckIcon}${attrs(['ErrorState.Pictogram.tone'])} />`]
				: []),
			`  <${screen}.Title>${title}</${screen}.Title>`,
			`  <${screen}.Description>${sentence}</${screen}.Description>`,
			`  <${screen}.Actions>`,
			...(buttons[screen].includes('retry') ? ['    <Button onPress={retry}>Try again</Button>'] : []),
			...(buttons[screen].includes('back')
				? ['    <Button variant="outline" onPress={goHome}>Back to home</Button>']
				: []),
			`  </${screen}.Actions>`,
			...(v['ErrorState.Details']
				? [`  <${screen}.Details label="Technical details">{error.message}</${screen}.Details>`]
				: []),
			`</${screen}>`,
		].join('\n');
	},
});
