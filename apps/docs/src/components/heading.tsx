import type { ReactNode } from 'react';

/** Clears the sticky example box (its height is measured by the playground into `--example-h`). */
export const belowExample = 'scroll-mt-[calc(var(--example-h,168px)-1.5rem)]';

/** A section title. `data-h` puts it in the « On this page » list. */
export const H2 = ({ id, children }: { id?: string; children: ReactNode }) => {
	const margin = id === 'options' || id === 'more' ? belowExample : 'scroll-mt-20';
	return (
		<h2 id={id} data-h="" className={`mt-14 ${margin} text-2xl leading-8 font-medium tracking-[-0.015em]`}>
			{children}
		</h2>
	);
};
