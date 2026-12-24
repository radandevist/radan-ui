import { Icon } from '@/components/icon';
import { Card } from '@radandevist/radan-ui/card';

import { bool, definePlayground, jsx, text } from './kit';

const truck = 'M10 17h4V5H2v12h3m10 0h-1m1-8h4l3 4v4h-2m-5 0a2 2 0 1 1-4 0m-5 0a2 2 0 1 1-4 0';

export default definePlayground({
	controls: {
		'Card.Header.Icon': bool(true),
		'Card.Header.Label.children': text('Sale'),
		'Card.Title.children': text('Wireless earbuds, black'),
		'Card.Description': bool(true),
		'Card.Footer': bool(true),
	},
	view: (v) => (
		<Card className="w-full max-w-sm">
			<Card.Header>
				<Card.Header.Heading>
					{v['Card.Header.Icon'] === true && (
						<Card.Header.Icon>
							<Icon d={truck} className="size-full" />
						</Card.Header.Icon>
					)}
					<Card.Header.Label>{String(v['Card.Header.Label.children'])}</Card.Header.Label>
				</Card.Header.Heading>
			</Card.Header>
			<Card.Body>
				<Card.Title>{String(v['Card.Title.children'])}</Card.Title>
				{v['Card.Description'] === true && <Card.Description>12 pieces, arrived 3 days ago</Card.Description>}
				{v['Card.Footer'] === true && (
					<Card.Footer className="mt-3">
						<Card.Description>Total 150,000 Ar</Card.Description>
					</Card.Footer>
				)}
			</Card.Body>
		</Card>
	),
	code: (v) =>
		[
			"import { Card } from '@radandevist/radan-ui/card';",
			'',
			'<Card>',
			'  <Card.Header>',
			'    <Card.Header.Heading>',
			...(v['Card.Header.Icon']
				? ['      <Card.Header.Icon>', '        <TruckIcon />', '      </Card.Header.Icon>']
				: []),
			`      <Card.Header.Label>${jsx(v['Card.Header.Label.children'])}</Card.Header.Label>`,
			'    </Card.Header.Heading>',
			'  </Card.Header>',
			'  <Card.Body>',
			`    <Card.Title>${jsx(v['Card.Title.children'])}</Card.Title>`,
			...(v['Card.Description'] ? ['    <Card.Description>12 pieces, arrived 3 days ago</Card.Description>'] : []),
			...(v['Card.Footer']
				? [
						'    <Card.Footer className="mt-3">',
						'      <Card.Description>Total 150,000 Ar</Card.Description>',
						'    </Card.Footer>',
					]
				: []),
			'  </Card.Body>',
			'</Card>',
		].join('\n'),
});
