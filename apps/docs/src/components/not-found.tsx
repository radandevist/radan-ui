import { LoadErrorState, NotFoundState, OfflineState } from '@radandevist/radan-ui/app-state';
import { Button } from '@radandevist/radan-ui/button';
import { Link, useRouter } from '@tanstack/react-router';
import { useEffect, useRef } from 'react';

export const NotFound = () => (
	<NotFoundState className="mt-10">
		<NotFoundState.Title>Page not found</NotFoundState.Title>
		<NotFoundState.Description>This address leads nowhere.</NotFoundState.Description>
		<NotFoundState.Actions>
			<Button variant="outline" nativeButton={false} role="link" render={<Link to="/$" params={{ _splat: '' }} />}>
				Go to the overview
			</Button>
		</NotFoundState.Actions>
	</NotFoundState>
);

/** A page that failed to load. Offline says so and tries again by itself when the network is back; any other failure offers « Try again ». */
export const LoadError = () => {
	const router = useRouter();
	const actions = useRef<HTMLDivElement>(null);
	const offline = globalThis.navigator?.onLine === false;
	// The page the visitor was on is gone: focus goes to the way out, so a keyboard visitor is not left on nothing.
	useEffect(() => actions.current?.querySelector('button')?.focus(), []);
	useEffect(() => {
		const retry = () => void router.invalidate();
		addEventListener('online', retry);
		return () => removeEventListener('online', retry);
	}, [router]);
	const State = offline ? OfflineState : LoadErrorState;
	return (
		<State className="mt-10">
			<State.Title>{offline ? 'You are offline' : 'This page did not load'}</State.Title>
			<State.Description>
				{offline ? 'This page loads again when the network is back.' : 'Something went wrong. Try again in a moment.'}
			</State.Description>
			<State.Actions>
				<div ref={actions}>
					<Button onPress={() => router.invalidate()}>Try again</Button>
				</div>
			</State.Actions>
		</State>
	);
};
