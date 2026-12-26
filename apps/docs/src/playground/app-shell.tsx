import { Icon } from '@/components/icon';
import { AppShell } from '@radandevist/radan-ui/app-shell';
import { useState } from 'react';

import { bool, definePlayground } from './kit';

const paths = {
	home: 'M5 12h-2l9-9l9 9h-2M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7',
	box: 'M12 3l8 4.5v9l-8 4.5l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12l-8-4.5',
};

type Shown = { start: boolean; panel: boolean; badge: boolean; count: boolean };

// The links of the example lead nowhere: they stay on this page.
const Example = ({ start, panel, badge, count }: Shown) => {
	const [open, setOpen] = useState(start);
	return (
		<AppShell panelOpen={open} className="min-h-0 w-full rounded-lg border border-border md:h-80">
			<AppShell.Rail aria-label="Example sections">
				<AppShell.Rail.Home aria-label="Example home" href="#example">
					E
				</AppShell.Rail.Home>
				<AppShell.Rail.Item aria-label="Home" href="#example">
					<Icon d={paths.home} />
				</AppShell.Rail.Item>
				<AppShell.Rail.Item aria-label={badge ? 'Orders, 3 to check' : 'Orders'} href="#example" active>
					<Icon d={paths.box} />
					{badge && <AppShell.Rail.Badge>3</AppShell.Rail.Badge>}
				</AppShell.Rail.Item>
			</AppShell.Rail>
			{panel && (
				<AppShell.Panel aria-label="Example orders">
					<AppShell.Panel.Group>
						<AppShell.Panel.Title>Orders</AppShell.Panel.Title>
						<AppShell.Panel.Item href="#example" active>
							<Icon d={paths.box} />
							<span>All orders</span>
							{count && <AppShell.Panel.Count>128</AppShell.Panel.Count>}
						</AppShell.Panel.Item>
						<AppShell.Panel.Item href="#example">
							<Icon d={paths.box} />
							<span>To check</span>
							{count && <AppShell.Panel.Count>3</AppShell.Panel.Count>}
						</AppShell.Panel.Item>
					</AppShell.Panel.Group>
				</AppShell.Panel>
			)}
			<AppShell.Body>
				<AppShell.TopBar>
					{panel && <AppShell.PanelToggle aria-label="Side panel" onClick={() => setOpen(!open)} />}
					<span className="truncate font-medium">All orders</span>
				</AppShell.TopBar>
				<AppShell.Main className="p-5 text-sm text-muted-foreground">The page.</AppShell.Main>
			</AppShell.Body>
		</AppShell>
	);
};

export default definePlayground({
	controls: {
		panelOpen: bool(true),
		'AppShell.Rail.Badge': bool(true),
		'AppShell.Panel': bool(true),
		'AppShell.Panel.Count': bool(true),
	},
	view: (v) => (
		<Example
			key={String(v.panelOpen)}
			start={v.panelOpen === true}
			panel={v['AppShell.Panel'] === true}
			badge={v['AppShell.Rail.Badge'] === true}
			count={v['AppShell.Panel.Count'] === true}
		/>
	),
	code: (v) => {
		const badge = v['AppShell.Rail.Badge'] === true;
		const panel = v['AppShell.Panel'] === true;
		const count = v['AppShell.Panel.Count'] === true;
		return [
			"import { AppShell } from '@radandevist/radan-ui/app-shell';",
			"import { PhoneTopBar } from '@radandevist/radan-ui/phone-top-bar';",
			'',
			panel ? '<AppShell panelOpen={panelOpen}>' : '<AppShell>',
			'  <AppShell.Rail aria-label="Sections">',
			'    <AppShell.Rail.Home aria-label="My app" render={<Link to="/" />}>E</AppShell.Rail.Home>',
			`    <AppShell.Rail.Item aria-label="${badge ? 'Orders, 3 to check' : 'Orders'}" active render={<Link to="/orders" />}>`,
			'      <BoxIcon />',
			...(badge ? ['      <AppShell.Rail.Badge>3</AppShell.Rail.Badge>'] : []),
			'    </AppShell.Rail.Item>',
			'  </AppShell.Rail>',
			...(panel
				? [
						'  <AppShell.Panel aria-label="Orders">',
						'    <AppShell.Panel.Group>',
						'      <AppShell.Panel.Title>Orders</AppShell.Panel.Title>',
						'      <AppShell.Panel.Item active render={<Link to="/orders" />}>',
						'        <BoxIcon />',
						'        <span>All orders</span>',
						...(count ? ['        <AppShell.Panel.Count>128</AppShell.Panel.Count>'] : []),
						'      </AppShell.Panel.Item>',
						'    </AppShell.Panel.Group>',
						'  </AppShell.Panel>',
					]
				: []),
			'  <AppShell.Body>',
			'    <AppShell.TopBar>',
			'      <PhoneTopBar.Menu label="Open navigation" onPress={openNavigation} />',
			...(panel ? ['      <AppShell.PanelToggle aria-label="Side panel" onClick={togglePanel} />'] : []),
			'      <PhoneTopBar.Title path={path} fallback="All orders" pageName="Orders" />',
			'    </AppShell.TopBar>',
			'    <AppShell.Main className="p-5">{page}</AppShell.Main>',
			'  </AppShell.Body>',
			'  {/* Below md: the same rail and panel, in a drawer */}',
			'  <AppShell.Drawer open={menu} onOpenChange={setMenu} aria-label="Navigation" closeLabel="Close">',
			'    <Rail />',
			...(panel ? ['    <Panel />'] : []),
			'  </AppShell.Drawer>',
			'</AppShell>',
		].join('\n');
	},
});
