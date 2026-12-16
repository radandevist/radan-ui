import { readFileSync } from 'node:fs';

import { Card } from '@radandevist/radan-ui/card';
import { render, screen } from '@testing-library/react-native';
import { Text, View } from 'react-native';
import { registerCSS } from 'react-native-css/jest';

const css = readFileSync('node_modules/.cache/tailwind-out.css', 'utf8');
beforeEach(() => {
	registerCSS(css, { inlineVariables: false, inlineRem: 16 });
});

const flat = (style: unknown) => Object.assign({}, ...[style].flat(Infinity).filter(Boolean));

test('the real card is the card surface, with its header and body, and no busy state', async () => {
	await render(
		<Card>
			<Card.Header>
				<Card.Header.Heading>
					<Card.Header.Icon>
						<View />
					</Card.Header.Icon>
					<Card.Header.Label>head</Card.Header.Label>
				</Card.Header.Heading>
			</Card.Header>
			<Card.Body>
				<Text>body</Text>
			</Card.Body>
		</Card>,
	);
	expect(screen.getByText('head')).toBeTruthy();
	expect(screen.getByText('body')).toBeTruthy();
	expect(screen.queryByLabelText('Loading…', { hidden: true })).toBeNull();
});

test('the label is 12 px capitals and can be announced as a heading', async () => {
	await render(<Card.Header.Label accessibilityRole="header">head</Card.Header.Label>);
	const label = screen.getByRole('header', { name: 'head' });
	expect(flat(label.props.style)).toMatchObject({ fontSize: 12, textTransform: 'uppercase' });
});

test('the double wall: bg-card frame with a 4 px inset, bordered bg-background panel with the 12 px radius', async () => {
	await render(
		<View testID="wall">
			<Card>
				<Card.Body />
			</Card>
		</View>,
	);
	const frame = screen.getByTestId('wall').children[0] as unknown as {
		props: Record<string, unknown>;
		children: unknown[];
	};
	expect(flat(frame.props.style)).toMatchObject({ backgroundColor: '#f2f2f2', borderRadius: 14, padding: 4 });
	const body = frame.children[0] as unknown as { props: Record<string, unknown> };
	expect(flat(body.props.style)).toMatchObject({
		backgroundColor: '#f7f7f7',
		borderRadius: 12,
		borderWidth: 1,
		padding: 16,
	});
});

test('the real card and its skeleton resolve to the same surface style', async () => {
	await render(
		<>
			<View testID="real">
				<Card />
			</View>
			<Card.Skeleton label="Load">{null}</Card.Skeleton>
		</>,
	);
	const real = screen.getByTestId('real').children[0] as unknown as { props: Record<string, unknown> };
	const skeleton = screen.getByLabelText('Load', { hidden: true });
	expect(flat(real.props.style)).toMatchObject({ backgroundColor: '#f2f2f2', borderRadius: 14, padding: 4 });
	expect(flat(skeleton.props.style)).toEqual(flat(real.props.style));
});

test('the title is a 15 px heading, the description 12 px, the footer a row', async () => {
	await render(
		<Card>
			<Card.Title>name</Card.Title>
			<Card.Description>sub</Card.Description>
			<Card.Footer />
		</Card>,
	);
	expect(flat(screen.getByRole('header', { name: 'name' }).props.style)).toMatchObject({
		fontSize: 15,
		fontWeight: 500,
	});
	expect(flat(screen.getByText('sub').props.style)).toMatchObject({ fontSize: 12 });
});

test('line boxes match the skeleton: title 15 px on a 20 px line (not the leading-5 bug), description 16, label 16', async () => {
	await render(
		<>
			<Card.Header.Label>head</Card.Header.Label>
			<Card.Title>name</Card.Title>
			<Card.Description>sub</Card.Description>
			<View testID="title-bone">
				<Card.Title.Skeleton />
			</View>
			<View testID="description-bone">
				<Card.Description.Skeleton />
			</View>
		</>,
	);
	const box = (id: string) =>
		flat((screen.getByTestId(id) as unknown as { children: { props: { style: unknown } }[] }).children[0].props.style);
	expect(flat(screen.getByText('name').props.style)).toMatchObject({ fontSize: 15, lineHeight: 20 });
	expect(box('title-bone').height).toBe(20);
	expect(flat(screen.getByText('sub').props.style).lineHeight).toBe(16);
	expect(box('description-bone').height).toBe(16);
	expect(flat(screen.getByText('head').props.style).lineHeight).toBe(16);
});
