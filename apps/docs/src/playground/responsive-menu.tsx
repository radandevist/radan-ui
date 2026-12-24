import { Icon } from '@/components/icon';
import { Button } from '@radandevist/radan-ui/button';
import { ResponsiveMenu } from '@radandevist/radan-ui/responsive-menu';
import { useState } from 'react';

import { bool, definePlayground, oneOf, pick } from './kit';

const aligns = ['start', 'center', 'end'] as const;
const truck =
	'M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a1.5 1.5 0 1 0 0-3a1.5 1.5 0 0 0 0 3M17 19a1.5 1.5 0 1 0 0-3a1.5 1.5 0 0 0 0 3';
const options = [
	{ value: 'sea', label: 'Boat', meta: 'SEA' },
	{ value: 'air', label: 'Plane', meta: 'AIR' },
	{ value: 'exp', label: 'Express plane', meta: 'EXP' },
];

const Example = ({ icon, meta, current, align }: { icon: boolean; meta: boolean; current: boolean; align: string }) => {
	const [value, setValue] = useState('sea');
	return (
		<ResponsiveMenu value={value} onChange={setValue} allowCurrent={current} align={oneOf(aligns, align)}>
			<ResponsiveMenu.Trigger render={<Button variant="outline" />}>
				{options.find((o) => o.value === value)?.label}
			</ResponsiveMenu.Trigger>
			<ResponsiveMenu.Content title="Transport">
				<ResponsiveMenu.Title />
				<ResponsiveMenu.Subtitle>The freight is computed again at once.</ResponsiveMenu.Subtitle>
				<ResponsiveMenu.Heading>Transport</ResponsiveMenu.Heading>
				{options.map((o) => (
					<ResponsiveMenu.Option key={o.value} value={o.value}>
						{icon && (
							<ResponsiveMenu.Option.Icon>
								<Icon d={truck} className="size-full" />
							</ResponsiveMenu.Option.Icon>
						)}
						<ResponsiveMenu.Option.Label>{o.label}</ResponsiveMenu.Option.Label>
						{meta && <ResponsiveMenu.Option.Meta>{o.meta}</ResponsiveMenu.Option.Meta>}
					</ResponsiveMenu.Option>
				))}
				<ResponsiveMenu.Separator />
				<ResponsiveMenu.Option value="blocked" disabled>
					<ResponsiveMenu.Option.Label>Forbidden</ResponsiveMenu.Option.Label>
				</ResponsiveMenu.Option>
			</ResponsiveMenu.Content>
		</ResponsiveMenu>
	);
};

export default definePlayground({
	controls: {
		allowCurrent: bool(),
		align: pick('start', ...aligns),
		'ResponsiveMenu.Option.Icon': bool(true),
		'ResponsiveMenu.Option.Meta': bool(true),
	},
	view: (v) => (
		<Example
			icon={v['ResponsiveMenu.Option.Icon'] === true}
			meta={v['ResponsiveMenu.Option.Meta'] === true}
			current={v.allowCurrent === true}
			align={String(v.align)}
		/>
	),
	code: (v, attrs) =>
		[
			"import { ResponsiveMenu } from '@radandevist/radan-ui/responsive-menu';",
			"import { Button } from '@radandevist/radan-ui/button';",
			'',
			`<ResponsiveMenu value={transport} onChange={setTransport}${attrs(['allowCurrent', 'align'])}>`,
			'  <ResponsiveMenu.Trigger render={<Button variant="outline" />}>{label}</ResponsiveMenu.Trigger>',
			'  <ResponsiveMenu.Content title="Transport">',
			'    <ResponsiveMenu.Title />',
			'    <ResponsiveMenu.Subtitle>The freight is computed again at once.</ResponsiveMenu.Subtitle>',
			'    <ResponsiveMenu.Heading>Transport</ResponsiveMenu.Heading>',
			...options.flatMap((o) => [
				`    <ResponsiveMenu.Option value="${o.value}">`,
				...(v['ResponsiveMenu.Option.Icon']
					? ['      <ResponsiveMenu.Option.Icon><TruckIcon /></ResponsiveMenu.Option.Icon>']
					: []),
				`      <ResponsiveMenu.Option.Label>${o.label}</ResponsiveMenu.Option.Label>`,
				...(v['ResponsiveMenu.Option.Meta']
					? [`      <ResponsiveMenu.Option.Meta>${o.meta}</ResponsiveMenu.Option.Meta>`]
					: []),
				'    </ResponsiveMenu.Option>',
			]),
			'    <ResponsiveMenu.Separator />',
			'    <ResponsiveMenu.Option value="blocked" disabled>',
			'      <ResponsiveMenu.Option.Label>Forbidden</ResponsiveMenu.Option.Label>',
			'    </ResponsiveMenu.Option>',
			'  </ResponsiveMenu.Content>',
			'</ResponsiveMenu>',
		].join('\n'),
});
