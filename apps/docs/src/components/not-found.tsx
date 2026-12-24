import { Link } from '@tanstack/react-router';

export const NotFound = () => (
	<>
		<h1 className="text-4xl leading-[1.15] font-medium tracking-[-0.025em]">Page not found</h1>
		<p className="mt-4 text-[19px] leading-[1.55] text-foreground-secondary">
			This address leads nowhere.{' '}
			<Link to="/$" params={{ _splat: '' }} className="underline">
				Go to the overview
			</Link>
			.
		</p>
	</>
);
