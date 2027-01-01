import { checkboxMark } from './checkbox.variants';

/** The tick (or the dash) drawn in the box. Shared by `Checkbox` and the box of a menu row. */
export const CheckboxMark = ({ dash = false }: { dash?: boolean }) => (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={3}
		strokeLinecap="round"
		strokeLinejoin="round"
		aria-hidden
		className={checkboxMark}
	>
		<path d={dash ? 'M6 12h12' : 'M5 12.5l4.5 4.5L19 7.5'} />
	</svg>
);
