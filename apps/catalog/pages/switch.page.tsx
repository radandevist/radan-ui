import { Switch } from '@radandevist/radan-ui/switch';

import { ControlsFormDemo } from './controls-form-demo';

const states = [
	['Off', {}],
	['On', { defaultChecked: true }],
	['Disabled', { disabled: true }],
	['Disabled, on', { disabled: true, defaultChecked: true }],
	['Read only, on', { readOnly: true, defaultChecked: true }],
	['Invalid', { invalid: true }],
	['Invalid, on', { invalid: true, defaultChecked: true }],
] as const;

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
	<section className="mt-8">
		<h2 className="mb-3 text-sm font-semibold text-muted-foreground">{title}</h2>
		{children}
	</section>
);

// A catalog page: both sizes in every state, then rows with text, a table-like list of small switches, and the skeletons.
const SwitchPage = () => (
	<main className="mx-auto max-w-3xl p-6">
		<h1 className="text-xl font-semibold">Switch</h1>
		{(['default', 'sm'] as const).map((size) => (
			<Section key={size} title={`States, alone, size ${size}`}>
				<div className="grid grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-x-6 gap-y-8">
					{states.map(([title, props]) => (
						<div key={title} className="flex items-center gap-2 text-sm">
							<Switch accessibilityLabel={`${title} ${size}`} size={size} {...props} />
							{title}
						</div>
					))}
				</div>
			</Section>
		))}
		<Section title="Rows: label and description on the left (a long text wraps, the switch stays)">
			<div className="flex w-96 max-w-full flex-col divide-y divide-border">
				<Switch.Field className="pb-4">
					<Switch.Label>Notifications</Switch.Label>
					<Switch.Description>Sent by e-mail, once a day.</Switch.Description>
					<Switch defaultChecked />
				</Switch.Field>
				<Switch.Field className="py-4">
					<Switch.Label>Share my activity with every member of every organisation I belong to</Switch.Label>
					<Switch.Description>
						Members see when you were last active, and which pages you opened this week.
					</Switch.Description>
					<Switch />
				</Switch.Field>
				<Switch.Field className="py-4" disabled>
					<Switch.Label>Disabled</Switch.Label>
					<Switch />
				</Switch.Field>
				<Switch.Field className="py-4" invalid>
					<Switch.Label>Invalid</Switch.Label>
					<Switch.Description>This setting is required by your plan.</Switch.Description>
					<Switch />
				</Switch.Field>
			</div>
		</Section>
		<Section title="In a table row (small)">
			<div className="w-80 max-w-full divide-y divide-border rounded-card border border-border bg-card text-sm">
				{['import-contacts', 'send-digest', 'clean-uploads'].map((job, index) => (
					<div key={job} className="flex min-h-11 items-center justify-between gap-3 px-3">
						<span className="truncate">{job}</span>
						<Switch size="sm" accessibilityLabel={`Enable ${job}`} defaultChecked={index !== 1} />
					</div>
				))}
			</div>
		</Section>
		<Section title="In a native form: reset, fieldset, submit">
			<ControlsFormDemo kind="switch" />
		</Section>
		<Section title="Skeleton">
			<div className="flex items-center gap-4">
				<Switch.Skeleton />
				<Switch.Skeleton size="sm" />
			</div>
		</Section>
	</main>
);

export default SwitchPage;
