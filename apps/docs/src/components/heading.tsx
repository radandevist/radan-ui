import type { ReactNode } from 'react';

/** A section title. `data-h` puts it in the « On this page » list. */
export const H2 = ({ id, children }: { id?: string; children: ReactNode }) => {
	const margin = id === 'options' || id === 'more' ? 'scroll-mt-36' : 'scroll-mt-20';
	return (
		<h2 id={id} data-h="" className={`mt-14 ${margin} text-2xl leading-8 font-medium tracking-[-0.015em]`}>
			{children}
		</h2>
	);
};
