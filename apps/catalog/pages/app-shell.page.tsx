import { demoOf, states } from './app-shell-demo';

// A catalog page: the frame in each state, one under the other, in a box of fixed height instead of the whole window.
const AppShellPage = () => {
	const demo = demoOf(new URLSearchParams(location.search).get('fixtures'));
	if (demo) {
		return demo;
	}
	return (
		<div className="flex flex-col gap-8 py-6">
			<h1 className="px-6 text-xl font-semibold">AppShell</h1>
			{states.map(({ title, draw }) => (
				<section key={title}>
					<h2 className="mb-3 px-6 text-sm font-semibold text-muted-foreground">{title}</h2>
					{draw('min-h-0 border-y border-border md:h-[420px]')}
				</section>
			))}
		</div>
	);
};

export default AppShellPage;
