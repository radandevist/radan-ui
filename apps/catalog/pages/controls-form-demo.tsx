import { Checkbox } from '@radandevist/radan-ui/checkbox';
import { Switch } from '@radandevist/radan-ui/switch';
import { memo, useState } from 'react';

type Kind = 'checkbox' | 'switch';
type ControlProps = {
	kind: Kind;
	name?: string;
	id?: string;
	defaultChecked?: boolean;
	accessibilityLabel?: string;
	className?: string;
};

const Control = ({ kind, ...props }: ControlProps) =>
	kind === 'checkbox' ? <Checkbox {...props} /> : <Switch {...props} />;

/** Never re-rendered (no props change): the browser alone must lock and unlock it with its fieldset. */
const Locked = memo(({ kind }: { kind: Kind }) => (
	<Control kind={kind} name="locked" defaultChecked accessibilityLabel="In a fieldset" />
));

const FieldDemo = ({ kind }: { kind: Kind }) =>
	kind === 'checkbox' ? (
		<Checkbox.Field>
			<Checkbox name="field-box" />
			<Checkbox.Label>Field label</Checkbox.Label>
			<Checkbox.Description>Field description</Checkbox.Description>
		</Checkbox.Field>
	) : (
		<Switch.Field>
			<Switch.Label>Field label</Switch.Label>
			<Switch.Description>Field description</Switch.Description>
			<Switch name="field-box" />
		</Switch.Field>
	);

/** A native form with the control under test: a free one on by default, one off, one in a fieldset, Reset and Submit. */
export const ControlsFormDemo = ({ kind }: { kind: Kind }) => {
	const [locked, setLocked] = useState(true);
	const [sent, setSent] = useState('');
	return (
		<div className="flex flex-col gap-6">
			<form
				data-testid="native-form"
				className="flex w-80 max-w-full flex-col gap-3 text-sm"
				onSubmit={(event) => {
					event.preventDefault();
					setSent([...new FormData(event.currentTarget)].map(([key, value]) => `${key}=${String(value)}`).join('&'));
				}}
			>
				<div className="flex items-center gap-3">
					<Control kind={kind} name="on" defaultChecked accessibilityLabel="On by default" />
					On by default
				</div>
				<div className="flex items-center gap-3">
					<Control kind={kind} name="off" accessibilityLabel="Off by default" />
					Off by default
				</div>
				<fieldset disabled={locked} className="flex items-center gap-3">
					<Locked kind={kind} />
					In a fieldset
				</fieldset>
				<fieldset disabled data-testid="legend-fieldset" className="flex items-center gap-3">
					<legend>
						<Control kind={kind} name="in-legend" accessibilityLabel="In the legend" />
					</legend>
					<Control kind={kind} name="after-legend" accessibilityLabel="After the legend" />
					After the legend
					<FieldDemo kind={kind} />
				</fieldset>
				<div className="flex items-center gap-3">
					<Control kind={kind} id={`${kind}-for`} name="for" />
					<label htmlFor={`${kind}-for`}>Named by a label for</label>
				</div>
				<div className="relative h-10 w-40 rounded-control border border-border">
					<Control kind={kind} className="absolute top-2 right-2" accessibilityLabel="Positioned" />
				</div>
				<div className="flex flex-wrap gap-2">
					<button type="reset" className="rounded-control border border-border px-3 py-1.5">
						Reset
					</button>
					<button type="submit" className="rounded-control border border-border px-3 py-1.5">
						Submit
					</button>
					<button
						type="button"
						className="rounded-control border border-border px-3 py-1.5"
						onClick={() => setLocked(!locked)}
					>
						{locked ? 'Unlock' : 'Lock'} the fieldset
					</button>
				</div>
				<output data-testid="sent">{sent}</output>
			</form>
			<form
				data-testid="cancel-form"
				onReset={(event) => event.preventDefault()}
				className="flex flex-wrap items-center gap-3 text-sm"
			>
				<Control kind={kind} name="kept" defaultChecked accessibilityLabel="Kept" />
				Kept when a reset is cancelled
				<button type="reset" className="rounded-control border border-border px-3 py-1.5">
					Reset, cancelled
				</button>
			</form>
		</div>
	);
};
