import { Icon } from '@/components/icon';
import { PhoneFrame } from '@/components/phone-frame';
import { Button } from '@radandevist/radan-ui/button';
import { PhoneTopBar } from '@radandevist/radan-ui/phone-top-bar';
import { type CSSProperties, useState } from 'react';

import { bool, definePlayground, quote, text } from './kit';

const bell =
	'M10 5a2 2 0 1 1 4 0a7 7 0 0 1 4 6v3a4 4 0 0 0 2 3H4a4 4 0 0 0 2-3v-3a7 7 0 0 1 4-6M9 17v1a3 3 0 0 0 6 0v-1';
// The app's own variable: the width the title may take, the screen less the controls of the bar.
// SAFETY: a CSS custom property; React passes it through to the style attribute.
const appVars = { '--header-title-width': 'calc(100vw - 184px)' } as CSSProperties;

const Example = ({ back, actions, fallback }: { back: boolean; actions: boolean; fallback: string }) => {
	const [open, setOpen] = useState(false);
	const [went, setWent] = useState(0);
	return (
		<PhoneFrame title="A phone screen with the top bar" height={200}>
			<div style={appVars}>
				<PhoneTopBar>
					<PhoneTopBar.Menu label="Open navigation" onPress={() => setOpen(!open)} expanded={open} />
					{back && <PhoneTopBar.Back label="Go back" onBack={() => setWent(went + 1)} />}
					<PhoneTopBar.Title path="/pickups/P-4" fallback={fallback} />
					{actions && (
						<PhoneTopBar.Actions>
							<Button variant="ghost" size="icon" accessibilityLabel="Notifications">
								<Icon d={bell} className="size-[1.1em]" />
							</Button>
						</PhoneTopBar.Actions>
					)}
				</PhoneTopBar>
				<p className="px-4 py-3 text-[15px] text-foreground-secondary">
					{open ? 'Navigation open.' : 'Navigation closed.'}{' '}
					{went > 0 && `Went back ${went} time${went > 1 ? 's' : ''}.`}
				</p>
			</div>
		</PhoneFrame>
	);
};

export default definePlayground({
	controls: {
		'PhoneTopBar.Back': bool(),
		'PhoneTopBar.Actions': bool(true),
		'PhoneTopBar.Title.fallback': text('Pickup P-4'),
	},
	view: (v) => (
		<Example
			back={v['PhoneTopBar.Back'] === true}
			actions={v['PhoneTopBar.Actions'] === true}
			fallback={String(v['PhoneTopBar.Title.fallback'])}
		/>
	),
	code: (v) =>
		[
			"import { PhoneTopBar } from '@radandevist/radan-ui/phone-top-bar';",
			...(v['PhoneTopBar.Actions'] ? ["import { Button } from '@radandevist/radan-ui/button';"] : []),
			'',
			'<PhoneTopBar>',
			'  <PhoneTopBar.Menu label="Open navigation" onPress={toggleNavigation} expanded={open} />',
			...(v['PhoneTopBar.Back'] ? ['  <PhoneTopBar.Back label="Go back" onBack={goBack} />'] : []),
			`  <PhoneTopBar.Title path="/pickups/P-4" fallback=${quote(String(v['PhoneTopBar.Title.fallback']))} />`,
			...(v['PhoneTopBar.Actions']
				? [
						'  <PhoneTopBar.Actions>',
						'    <Button variant="ghost" size="icon" accessibilityLabel="Notifications">',
						'      <BellIcon />',
						'    </Button>',
						'  </PhoneTopBar.Actions>',
					]
				: []),
			'</PhoneTopBar>',
		].join('\n'),
});
