import { AppShell } from '@radandevist/radan-ui/app-shell';
import { PhoneTopBar } from '@radandevist/radan-ui/phone-top-bar';
import {
	createHashHistory,
	createRootRoute,
	createRoute,
	createRouter,
	Link,
	Outlet,
	RouterProvider,
	useBlocker,
} from '@tanstack/react-router';
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';

import '../app.css';

// The drawer inside a real router, as an app has it: loaders that count their runs, a page with a guard on unsaved
// changes (the router's own blocker with a dialog of its own), scroll restoration. For app-shell-router.spec.ts.
declare global {
	interface Window {
		loads: string[];
		closes: number;
	}
}
window.loads = [];
window.closes = 0;

const Shell = () => {
	const [menu, setMenu] = useState(false);
	return (
		<AppShell>
			<AppShell.Body>
				<AppShell.TopBar>
					<PhoneTopBar.Menu label="Menu" onPress={() => setMenu(true)} expanded={menu} />
				</AppShell.TopBar>
				<AppShell.Main className="p-5">
					<Outlet />
				</AppShell.Main>
			</AppShell.Body>
			<AppShell.Drawer
				open={menu}
				onOpenChange={(next) => {
					window.closes += next ? 0 : 1;
					setMenu(next);
				}}
				aria-label="Navigation"
			>
				<AppShell.Rail aria-label="Sections">
					<AppShell.Rail.Item aria-label="A" render={<Link to="/a" />}>
						A
					</AppShell.Rail.Item>
				</AppShell.Rail>
				<AppShell.Panel aria-label="Pages">
					{['/a', '/b', '/dirty'].map((to) => (
						<AppShell.Panel.Item key={to} render={<Link to={to} />}>
							<span>go {to}</span>
						</AppShell.Panel.Item>
					))}
					<AppShell.Panel.Item href="/?page=sheet">
						<span>other document</span>
					</AppShell.Panel.Item>
				</AppShell.Panel>
			</AppShell.Drawer>
		</AppShell>
	);
};

const Lines = ({ title }: { title: string }) => (
	<>
		<h1 className="text-xl">{title}</h1>
		{Array.from({ length: 80 }, (_, i) => (
			<p key={i} className="py-2 text-sm">
				{title} line {i}
			</p>
		))}
	</>
);

const Dirty = () => {
	const blocker = useBlocker({ shouldBlockFn: () => true, withResolver: true, enableBeforeUnload: false });
	return (
		<>
			{blocker.status === 'blocked' && (
				<div role="alertdialog" aria-label="Unsaved changes" className="fixed inset-x-10 top-40 z-50 bg-background p-4">
					<button type="button" onClick={() => blocker.reset()}>
						Stay
					</button>
					<button type="button" onClick={() => blocker.proceed()}>
						Leave
					</button>
				</div>
			)}
			<input aria-label="Field" className="mb-4 w-full border" />
			<Lines title="dirty" />
		</>
	);
};

const root = createRootRoute({ component: Shell });
const page = (path: string, component: () => React.ReactNode) =>
	createRoute({
		getParentRoute: () => root,
		path,
		loader: () => {
			window.loads.push(path);
		},
		component,
	});

const routeTree = root.addChildren([
	page('/a', () => <Lines title="a" />),
	page('/b', () => <Lines title="b" />),
	page('/dirty', Dirty),
]);
const router = createRouter({ routeTree, history: createHashHistory(), scrollRestoration: true });
if (!location.hash) {
	location.hash = '#/a';
}

createRoot(document.getElementById('root')!).render(
	<StrictMode>
		<RouterProvider router={router} />
	</StrictMode>,
);
