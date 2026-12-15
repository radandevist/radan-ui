export const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

// Decimal places of a number, exponent notation included (1e-7 -> 7).
export const decimals = (n: number) => {
	const [mantissa = '', exp = '0'] = String(n).split('e');
	return Math.max(0, (mantissa.split('.')[1] ?? '').length - Number(exp));
};

// The nearest value on the step's grid (counted from `min` when it is finite), without float noise.
export const snapToGrid = (n: number, step: number, min: number) => {
	const base = Number.isFinite(min) ? min : 0;
	return Number((base + Math.round((n - base) / step) * step).toFixed(Math.max(decimals(step), decimals(base))));
};

// One step from `n` keeping the decimals it already has (2.95 + 0.1 -> 3.05): no grid, so a typed precision survives.
export const stepFree = (n: number, delta: number) =>
	Number((n + delta).toFixed(Math.max(decimals(n), decimals(delta))));

/** The default parse: a typed number ("1,5" and "1.5" are 1.5, spaces ignored); empty or not a finite number is NaN. */
export const parseNumber = (text: string) => {
	const clean = text.replace(/\s/g, '').replace(',', '.');
	const n = clean === '' ? Number.NaN : Number(clean);
	return Number.isFinite(n) ? n : Number.NaN;
};

/** The default format: `String(n)`, nothing for NaN. */
export const formatNumber = (n: number) => (Number.isNaN(n) ? '' : String(n));

/** The step when none is given: the held value's decimals (at most 2: 12.5 -> 0.1), else 1. */
export const autoStep = (n: number) => {
	const d = Math.min(Number.isNaN(n) ? 0 : decimals(n), 2);
	return d > 0 ? 10 ** -d : 1;
};
