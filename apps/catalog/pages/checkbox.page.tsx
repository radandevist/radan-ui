import { Checkbox } from '@radandevist/radan-ui/checkbox';
import { useState } from 'react';

const states = [
	['Unchecked', {}],
	['Checked', { defaultChecked: true }],
	['Indeterminate', { indeterminate: true }],
	['Disabled', { disabled: true }],
	['Disabled, checked', { disabled: true, defaultChecked: true }],
	['Read only, checked', { readOnly: true, defaultChecked: true }],
	['Invalid', { invalid: true }],
	['Invalid, checked', { invalid: true, defaultChecked: true }],
] as const;

const names = ['Mia Dupont', 'Hugo Simon', 'Maximilienne-Alexandrine de la Rochefoucauld-Montmorency'];

/** A selectable list: the header box selects all and is indeterminate while only some are ticked. */
const SelectList = ({ count }: { count: number }) => {
	const rows = Array.from({ length: count }, (_, index) => ({
		id: index,
		name: `${names[index % 3]} ${count > 3 ? index + 1 : ''}`,
	}));
	const [picked, setPicked] = useState<number[]>([]);
	const all = count > 0 && picked.length === count;
	return (
		<div className="w-80 max-w-full rounded-card border border-border bg-card" data-testid={`list-${count}`}>
			<div className="flex items-center gap-3 border-b border-border px-3 py-2.5 text-sm font-medium">
				<Checkbox
					accessibilityLabel="Select all"
					disabled={count === 0}
					checked={all}
					indeterminate={picked.length > 0 && !all}
					onCheckedChange={(next) => setPicked(next ? rows.map((row) => row.id) : [])}
				/>
				{picked.length} of {count} selected
			</div>
			{count === 0 && <p className="px-3 py-6 text-center text-sm text-muted-foreground">Nothing to select.</p>}
			<div className={count > 10 ? 'max-h-64 overflow-y-auto' : undefined}>
				{rows.map((row) => (
					<div key={row.id} className="flex min-h-11 items-center gap-3 px-3 text-sm">
						<Checkbox
							accessibilityLabel={`Select ${row.name}`}
							checked={picked.includes(row.id)}
							onCheckedChange={(next) =>
								setPicked((now) => (next ? [...now, row.id] : now.filter((id) => id !== row.id)))
							}
						/>
						<span className="min-w-0 truncate">{row.name}</span>
					</div>
				))}
			</div>
		</div>
	);
};

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
	<section className="mt-8">
		<h2 className="mb-3 text-sm font-semibold text-muted-foreground">{title}</h2>
		{children}
	</section>
);

// A catalog page: every state alone and in a row, a form, and a selectable list with 0, 1, 3 and 100 rows.
const CheckboxPage = () => (
	<main className="mx-auto max-w-3xl p-6">
		<h1 className="text-xl font-semibold">Checkbox</h1>
		<Section title="States, alone">
			<div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
				{states.map(([title, props]) => (
					<div key={title} className="flex items-center gap-2 text-sm">
						<Checkbox accessibilityLabel={title} {...props} />
						{title}
					</div>
				))}
			</div>
		</Section>
		<Section title="With a label and a description (a long one wraps under the label)">
			<div className="flex w-80 max-w-full flex-col gap-4">
				<Checkbox.Field>
					<Checkbox />
					<Checkbox.Label>Send me news</Checkbox.Label>
					<Checkbox.Description>One mail a month, never more.</Checkbox.Description>
				</Checkbox.Field>
				<Checkbox.Field>
					<Checkbox defaultChecked />
					<Checkbox.Label>I have read the terms of use and the privacy policy of the service</Checkbox.Label>
					<Checkbox.Description>
						You can change your mind at any time in your account settings, under privacy.
					</Checkbox.Description>
				</Checkbox.Field>
				<Checkbox.Field disabled>
					<Checkbox />
					<Checkbox.Label>Disabled</Checkbox.Label>
				</Checkbox.Field>
				<Checkbox.Field invalid>
					<Checkbox />
					<Checkbox.Label>Invalid</Checkbox.Label>
					<Checkbox.Description>You must accept to continue.</Checkbox.Description>
				</Checkbox.Field>
			</div>
		</Section>
		<Section title="Selectable list, 0 rows">
			<SelectList count={0} />
		</Section>
		<Section title="1 row">
			<SelectList count={1} />
		</Section>
		<Section title="3 rows (the last name is long)">
			<SelectList count={3} />
		</Section>
		<Section title="100 rows">
			<SelectList count={100} />
		</Section>
		<Section title="Skeleton">
			<Checkbox.Skeleton />
		</Section>
	</main>
);

export default CheckboxPage;
