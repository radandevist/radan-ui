/**
 * The spoken share of each value, in whole percents that add up to exactly 100 (largest remainder: floor every share,
 * then give the missing points to the largest remainders, the earlier value first on a tie). A value whose share rounds
 * to 0 reads "< 1 %", never "0 %". `locale` is required by the caller: no runtime default, so the server and the client
 * render the same text.
 */
const sum = (numbers: number[]) => {
	let total = 0;
	for (const n of numbers) {
		total += n;
	}
	return total;
};

export const spokenShares = (values: number[], locale: string): string[] => {
	const total = sum(values);
	if (total <= 0) {
		return values.map(() => '');
	}
	const exact = values.map((value) => (value / total) * 100);
	const points = exact.map(Math.floor);
	const missing = 100 - sum(points);
	const byRemainder = exact.map((x, i) => ({ i, r: x - Math.floor(x) })).sort((a, b) => b.r - a.r || a.i - b.i);
	for (const { i } of byRemainder.slice(0, missing)) {
		points[i] = (points[i] ?? 0) + 1;
	}
	const percent = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 0 });
	return points.map((p) => (p === 0 ? `< ${percent.format(0.01)}` : percent.format(p / 100)));
};
