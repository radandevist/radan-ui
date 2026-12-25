import { Button } from '@radandevist/radan-ui/button';
import { Sheet } from '@radandevist/radan-ui/sheet';
import { useState } from 'react';

import { bool, definePlayground, oneOf, pick } from './kit';

const heights = ['80vh', '60vh', '40vh'] as const;
const photos = [
	'Front of the box',
	'Back of the box',
	'The label',
	'The product alone',
	'The plug',
	'The cable',
	'The manual',
	'The size next to a hand',
	'The box seen from above',
	'The seal',
];

const Example = ({ height, description }: { height: (typeof heights)[number]; description: boolean }) => {
	const [open, setOpen] = useState(false);
	return (
		<Sheet open={open} onOpenChange={setOpen}>
			<Sheet.Trigger render={<Button variant="outline" />}>Open the sheet</Sheet.Trigger>
			<Sheet.Content title="Photos" maxHeight={height}>
				<Sheet.Header>
					<Sheet.Title />
					{description && <Sheet.Description>Swipe down, tap outside or press Escape to close.</Sheet.Description>}
				</Sheet.Header>
				{photos.map((photo) => (
					<p key={photo} className="px-4 py-3 text-[15px]">
						{photo}
					</p>
				))}
			</Sheet.Content>
		</Sheet>
	);
};

export default definePlayground({
	controls: {
		'Sheet.Content.maxHeight': pick('80vh', ...heights),
		'Sheet.Description': bool(true),
	},
	view: (v) => (
		<Example height={oneOf(heights, v['Sheet.Content.maxHeight'])} description={v['Sheet.Description'] === true} />
	),
	code: (v, attrs) => {
		return [
			"import { Sheet } from '@radandevist/radan-ui/sheet';",
			"import { Button } from '@radandevist/radan-ui/button';",
			'',
			'<Sheet open={open} onOpenChange={setOpen}>',
			'  <Sheet.Trigger render={<Button variant="outline" />}>Open the sheet</Sheet.Trigger>',
			`  <Sheet.Content title="Photos"${attrs(['Sheet.Content.maxHeight'])}>`,
			'    <Sheet.Header>',
			'      <Sheet.Title />',
			...(v['Sheet.Description']
				? ['      <Sheet.Description>Swipe down, tap outside or press Escape to close.</Sheet.Description>']
				: []),
			'    </Sheet.Header>',
			'    <PhotoList />',
			'  </Sheet.Content>',
			'</Sheet>',
		].join('\n');
	},
});
