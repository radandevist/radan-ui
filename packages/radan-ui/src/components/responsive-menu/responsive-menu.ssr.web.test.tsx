// @vitest-environment node
import { renderToString } from 'react-dom/server';
import { expect, test } from 'vitest';

import { ResponsiveMenu } from './responsive-menu.web';

test('first paint, no JavaScript: one trigger, a button, the same markup for every window', () => {
	const html = renderToString(
		<ResponsiveMenu>
			<ResponsiveMenu.Trigger data-testid="t">Open</ResponsiveMenu.Trigger>
			<ResponsiveMenu.Content title="T">
				<ResponsiveMenu.Title />
				<ResponsiveMenu.Item>Go</ResponsiveMenu.Item>
			</ResponsiveMenu.Content>
		</ResponsiveMenu>,
	);
	expect(html.match(/<button/g)).toHaveLength(1);
	expect(html.match(/data-testid="t"/g)).toHaveLength(1);
	expect(html).toContain('aria-expanded="false"');
	// Nothing hidden by a media query, nothing of either surface.
	expect(html).not.toContain('max-md:hidden');
	expect(html).not.toContain('data-mode');
});
