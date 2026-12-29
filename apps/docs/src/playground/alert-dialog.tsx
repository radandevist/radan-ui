import { AlertDialog } from '@radandevist/radan-ui/alert-dialog';
import { Button } from '@radandevist/radan-ui/button';
import { useState } from 'react';

import { definePlayground, num } from './kit';

const Example = ({ rows }: { rows: number }) => {
	const [open, setOpen] = useState(false);
	return (
		<>
			<Button variant="outline" onPress={() => setOpen(true)}>
				Ask
			</Button>
			<AlertDialog open={open} onOpenChange={setOpen}>
				<AlertDialog.Content>
					<AlertDialog.Title>Add {rows} people?</AlertDialog.Title>
					<AlertDialog.Description>They get the role at once.</AlertDialog.Description>
					<AlertDialog.Body>
						<ul className="grid gap-2 text-[15px]">
							{Array.from({ length: rows }, (_, index) => (
								<li key={index}>Person {index + 1}</li>
							))}
						</ul>
					</AlertDialog.Body>
					<AlertDialog.Actions>
						<AlertDialog.Close render={<Button variant="outline" />}>Back</AlertDialog.Close>
						<Button onPress={() => setOpen(false)}>Add {rows} people</Button>
					</AlertDialog.Actions>
				</AlertDialog.Content>
			</AlertDialog>
		</>
	);
};

export default definePlayground({
	controls: { 'AlertDialog.Body': num(3, 1, 250) },
	view: (v) => <Example rows={Number(v['AlertDialog.Body'])} />,
	code: () =>
		[
			"import { AlertDialog } from '@radandevist/radan-ui/alert-dialog';",
			"import { Button } from '@radandevist/radan-ui/button';",
			'',
			'<AlertDialog open={open} onOpenChange={setOpen}>',
			'  <AlertDialog.Content>',
			'    <AlertDialog.Title>Add 99 people?</AlertDialog.Title>',
			'    <AlertDialog.Description>They get the role at once.</AlertDialog.Description>',
			'    <AlertDialog.Body>{names}</AlertDialog.Body>',
			'    <AlertDialog.Actions>',
			'      <AlertDialog.Close render={<Button variant="outline" />}>Back</AlertDialog.Close>',
			'      <Button onPress={save}>Add 99 people</Button>',
			'    </AlertDialog.Actions>',
			'  </AlertDialog.Content>',
			'</AlertDialog>',
		].join('\n'),
});
