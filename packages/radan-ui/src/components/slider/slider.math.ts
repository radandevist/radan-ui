/** Where `value` sits along `min`..`max`, in percent (0 to 100). */
export const percent = (value: number, min: number, max: number) =>
	max > min ? Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100)) : 0;

const decimals = (n: number) => (String(n).split('.')[1] ?? '').length;

/** `value` on the step's grid from `min`, within `min`..`max`, without float noise (0.1 + 0.2 lands on 0.3). */
export const snap = (value: number, min: number, max: number, step: number) => {
	const onGrid = min + Math.round((value - min) / step) * step;
	const clamped = Math.min(max, Math.max(min, onGrid));
	return Number(clamped.toFixed(Math.max(decimals(step), decimals(min))));
};
