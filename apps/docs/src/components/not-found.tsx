import { Button } from '@radandevist/radan-ui/button';
import { Link, useRouter } from '@tanstack/react-router';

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

export const LoadError = () => {
	const router = useRouter();
	return (
		<>
			<h1 className="text-4xl leading-[1.15] font-medium tracking-[-0.025em]">This page did not load</h1>
			<p className="mt-4 text-[19px] leading-[1.55] text-foreground-secondary">
				Check your connection, then try again.
			</p>
			<Button className="mt-6" onPress={() => router.invalidate()}>
				Try again
			</Button>
		</>
	);
};
