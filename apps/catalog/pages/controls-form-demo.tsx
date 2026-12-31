import { Checkbox } from '@radandevist/radan-ui/checkbox';
import { Switch } from '@radandevist/radan-ui/switch';
import { useState } from 'react';

/** A native form with the control under test: a free one on by default, one off, one in a fieldset, Reset and Submit. */
export const ControlsFormDemo = ({ kind }: { kind: 'checkbox' | 'switch' }) => {
	const [locked, setLocked] = useState(true);
	const [sent, setSent] = useState('');
	const Control = kind === 'checkbox' ? Checkbox : Switch;
	return (
		<form
			data-testid="native-form"
			className="flex w-80 max-w-full flex-col gap-3 text-sm"
			onSubmit={(event) => {
				event.preventDefault();
				setSent([...new FormData(event.currentTarget)].map(([key, value]) => `${key}=${String(value)}`).join('&'));
			}}
		>
			<div className="flex items-center gap-3">
				<Control name="on" defaultChecked accessibilityLabel="On by default" />
				On by default
			</div>
			<div className="flex items-center gap-3">
				<Control name="off" accessibilityLabel="Off by default" />
				Off by default
			</div>
			<fieldset disabled={locked} className="flex items-center gap-3">
				<Control name="locked" defaultChecked accessibilityLabel="In a fieldset" />
				In a fieldset
			</fieldset>
			<div className="flex gap-2">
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
	);
};
