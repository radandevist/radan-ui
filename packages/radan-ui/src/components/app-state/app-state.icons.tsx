import type { StateIcon } from './app-state.contract';

// The five Tabler glyphs the ready-made error screens draw, copied (no icon package) with their marker classes.
const glyph = (name: string, paths: string[]): StateIcon => {
	const Glyph = ({ className, stroke = 2 }: { className?: string; stroke?: number }) => (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			width="24"
			height="24"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth={stroke}
			strokeLinecap="round"
			strokeLinejoin="round"
			className={className ? `tabler-icon tabler-icon-${name} ${className}` : `tabler-icon tabler-icon-${name}`}
		>
			{paths.map((d) => (
				<path key={d} d={d} />
			))}
		</svg>
	);
	return Glyph;
};

export const ZoomQuestionIcon = glyph('zoom-question', [
	'M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0',
	'M21 21l-6 -6',
	'M10 13l0 .01',
	'M10 10a1.5 1.5 0 1 0 -1.14 -2.474',
]);

export const LockIcon = glyph('lock', [
	'M5 13a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-6',
	'M11 16a1 1 0 1 0 2 0a1 1 0 0 0 -2 0',
	'M8 11v-4a4 4 0 1 1 8 0v4',
]);

export const ServerOffIcon = glyph('server-off', [
	'M12 12h-6a3 3 0 0 1 -3 -3v-2c0 -1.083 .574 -2.033 1.435 -2.56m3.565 -.44h10a3 3 0 0 1 3 3v2a3 3 0 0 1 -3 3h-2',
	'M16 12h2a3 3 0 0 1 3 3v2m-1.448 2.568a2.986 2.986 0 0 1 -1.552 .432h-12a3 3 0 0 1 -3 -3v-2a3 3 0 0 1 3 -3h6',
	'M7 8v.01',
	'M7 16v.01',
	'M3 3l18 18',
]);

export const WifiOffIcon = glyph('wifi-off', [
	'M12 18l.01 0',
	'M9.172 15.172a4 4 0 0 1 5.656 0',
	'M6.343 12.343a7.963 7.963 0 0 1 3.864 -2.14m4.163 .155a7.965 7.965 0 0 1 3.287 2',
	'M3.515 9.515a12 12 0 0 1 3.544 -2.455m3.101 -.92a12 12 0 0 1 10.325 3.374',
	'M3 3l18 18',
]);

export const AlertTriangleIcon = glyph('alert-triangle', [
	'M12 9v4',
	'M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636 -2.87l-8.106 -13.536a1.914 1.914 0 0 0 -3.274 0',
	'M12 16h.01',
]);
