import { Button } from '@radandevist/radan-ui/button';
import { Collapse } from '@radandevist/radan-ui/collapse';

import { bool, definePlayground, oneOf, pick } from './kit';

const axes = ['x', 'y'] as const;
const sides = ['left', 'right'] as const;

export default definePlayground({
	controls: {
		open: bool(true),
		axis: pick('x', ...axes),
		from: pick('left', ...sides),
	},
	// `from` is for a button in a bar: a block in a column has no side.
	onlyWhen: { from: (v) => v.axis !== 'y' },
	view: (v) => {
		const axis = oneOf(axes, v.axis);
		const from = oneOf(sides, v.from);
		const open = v.open === true;
		if (axis === 'y') {
			return (
				<div className="w-full max-w-xs">
					<p className="text-[15px]">Weight: 0.8 kg</p>
					<Collapse open={open} axis="y">
						<p className="text-[15px] text-foreground-secondary">Paid to the forwarder, not to the seller.</p>
					</Collapse>
					<p className="mt-4 text-[15px]">Price: 28,318 Ar</p>
				</div>
			);
		}
		return (
			<div className="flex gap-2">
				<Button variant="outline">Edit</Button>
				<Collapse open={open} from={from}>
					<Button variant="destructive">Delete</Button>
				</Collapse>
				<Button variant="outline">Share</Button>
			</div>
		);
	},
	code: (v, attrs) => {
		const y = v.axis === 'y';
		const body = y
			? [
					'<p>Weight: 0.8 kg</p>',
					`<Collapse open={open}${attrs(['axis'])}>`,
					'  <p>Paid to the forwarder, not to the seller.</p>',
					'</Collapse>',
					'<p className="mt-4">Price: 28,318 Ar</p>',
				]
			: [
					'<div className="flex gap-2">',
					'  <Button variant="outline">Edit</Button>',
					`  <Collapse open={open}${attrs(['from'])}>`,
					'    <Button variant="destructive">Delete</Button>',
					'  </Collapse>',
					'  <Button variant="outline">Share</Button>',
					'</div>',
				];
		return [
			"import { Collapse } from '@radandevist/radan-ui/collapse';",
			...(y ? [] : ["import { Button } from '@radandevist/radan-ui/button';"]),
			'',
			...body,
		].join('\n');
	},
});
