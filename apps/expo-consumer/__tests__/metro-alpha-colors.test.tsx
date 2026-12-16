import { readFileSync } from 'node:fs';

import { BoneLine } from '@radandevist/radan-ui/bone-line';
import { render, screen } from '@testing-library/react-native';
import { Text, View } from 'react-native';
import { compile } from 'react-native-css/compiler';
import { StyleCollection } from 'react-native-css/native-internal';
// For its beforeEach: clears the style registry between tests.
import 'react-native-css/jest';

// Metro hands the compiled sheet to the app as JSON (react-native-css metro/injection-code.ts: `JSON.stringify`), so an
// `undefined` inside a style descriptor reaches the phone as `null`. `registerCSS` skips that round trip; this file does
// not, which is how an alpha colour (`bg-foreground/10`, `bg-black/35`…) that resolves under registerCSS was blank on
// the device.
const css = readFileSync('node_modules/.cache/tailwind-out.css', 'utf8');
beforeEach(() => {
	const sheet = compile(css, { inlineVariables: false, inlineRem: 16 }).stylesheet();
	StyleCollection.inject(JSON.parse(JSON.stringify(sheet)));
});

const flat = (style: unknown) => Object.assign({}, ...[style].flat(Infinity).filter(Boolean));
const rgba = /^rgba\(\d+(\.\d+)?, \d+(\.\d+)?, \d+(\.\d+)?, 0?\.\d+\)$/;

// The library's alpha classes (bone, sheet backdrop, toast tiles, slider tick): each one a translucent rgba.
test.each([
	'bg-foreground/10',
	'bg-black/35',
	'bg-muted-foreground/15',
	'bg-status-success/15',
	'bg-destructive/15',
	'bg-status-warning/15',
	'bg-[color:var(--radan-ui-status-open-foreground)]/15',
	'bg-muted-foreground/60',
])('%s resolves to a real rgba after the Metro JSON round trip', async (cls) => {
	await render(<View testID="probe" className={cls} />);
	expect(flat(screen.getByTestId('probe').props.style).backgroundColor).toMatch(rgba);
});

test('the bone paints its 10 % fill on the device path', async () => {
	await render(
		<View testID="bone">
			<BoneLine size="sm" width="w-16" />
		</View>,
	);
	const bone = screen.getByTestId('bone').children[0] as unknown as { props: { style: unknown } };
	expect(flat(bone.props.style).backgroundColor).toMatch(/^rgba\(.*, 0\.1\)$/);
});

test('text and border alpha colours resolve too; opaque colours and font sizes are untouched', async () => {
	await render(
		<>
			<Text testID="text" className="text-sm text-foreground/70">
				x
			</Text>
			<View testID="border" className="border border-foreground/10" />
			<View testID="opaque" className="bg-foreground" />
		</>,
	);
	expect(flat(screen.getByTestId('text').props.style)).toMatchObject({
		fontSize: 14,
		color: expect.stringMatching(rgba),
	});
	expect(flat(screen.getByTestId('border').props.style).borderColor).toMatch(rgba);
	expect(flat(screen.getByTestId('opaque').props.style).backgroundColor).toMatch(/^#/);
});
