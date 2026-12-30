// @vitest-environment jsdom
import {
	createMemoryHistory,
	createRootRoute,
	createRoute,
	createRouter,
	Outlet,
	RouterProvider,
	useBlocker,
	useNavigate,
} from '@tanstack/react-router';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, expect, test, vi } from 'vitest';

import { people, serverOf, Words } from '../add-panel/add-panel.testing';
import { AddPanel } from '../add-panel/add-panel.web';

afterEach(cleanup);

// The real TanStack Router: the panel is open on the page, its close is a navigation, and the router blocks it while there
// are choices (`shouldBlockFn` with `withResolver`).
const Page = () => {
	const navigate = useNavigate();
	const [chosen, setChosen] = useState(0);
	const blocker = useBlocker({ shouldBlockFn: () => chosen > 0, withResolver: true });
	return (
		<AddPanel
			open
			onOpenChange={(next) => {
				if (!next) {
					void navigate({ to: '/elsewhere' });
				}
			}}
			search={serverOf(people(5))}
			debounce={0}
			onSave={async () => undefined}
			onChoicesChange={setChosen}
			leaveRequest={blocker.status === 'blocked' ? { onLeave: blocker.proceed, onStay: blocker.reset } : undefined}
		>
			<Words />
		</AddPanel>
	);
};

const start = () => {
	const root = createRootRoute({ component: Outlet });
	const index = createRoute({ getParentRoute: () => root, path: '/', component: Page });
	const elsewhere = createRoute({ getParentRoute: () => root, path: '/elsewhere', component: () => <p>Elsewhere</p> });
	const router = createRouter({
		routeTree: root.addChildren([index, elsewhere]),
		history: createMemoryHistory({ initialEntries: ['/'] }),
	});
	render(<RouterProvider router={router} />);
	return router;
};

test.each(['Escape', 'Cancel'])('%s, « Leave »: the router lets the navigation go after ONE question', async (way) => {
	const router = start();
	await screen.findByRole('dialog', { name: 'Add members' });
	await vi.waitFor(() => expect(screen.queryByText('Loading')).toBeNull());
	fireEvent.click(screen.getByRole('button', { name: 'Person 0' }));
	if (way === 'Escape') {
		fireEvent.keyDown(screen.getByRole('dialog', { name: 'Add members' }), { key: 'Escape' });
	} else {
		fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
	}
	const question = await screen.findByRole('alertdialog', { name: 'Leave without adding?' });
	fireEvent.click(within(question).getByRole('button', { name: 'Leave' }));
	await screen.findByText('Elsewhere');
	expect(router.state.location.pathname).toBe('/elsewhere');
});
