import { AlertDialog } from '@radandevist/radan-ui/alert-dialog';
import { Button } from '@radandevist/radan-ui/button';
import { useState } from 'react';

// A catalog page: a short confirmation, and one with a long list that keeps its size and scrolls inside.
const Demo = ({ label, rows }: { label: string; rows: number }) => {
	const [open, setOpen] = useState(false);
	return (
		<>
			<Button variant="outline" onPress={() => setOpen(true)}>
				{label}
			</Button>
			<AlertDialog open={open} onOpenChange={setOpen}>
				<AlertDialog.Content>
					<AlertDialog.Title>Add {rows} people?</AlertDialog.Title>
					<AlertDialog.Description>They get the role at once.</AlertDialog.Description>
					<AlertDialog.Body>
						<ul className="grid gap-2.5 text-[15px]">
							{Array.from({ length: rows }, (_, index) => (
								<li key={index}>Person {index + 1}</li>
							))}
						</ul>
					</AlertDialog.Body>
					<AlertDialog.Actions>
						<AlertDialog.Close render={<Button variant="outline" className="h-11 md:h-9" />}>Back</AlertDialog.Close>
						<Button className="h-11 md:h-9">Add {rows} people</Button>
					</AlertDialog.Actions>
				</AlertDialog.Content>
			</AlertDialog>
		</>
	);
};

const AlertDialogPage = () => (
	<main className="mx-auto max-w-3xl p-6">
		<h1 className="mb-6 text-xl font-semibold">AlertDialog</h1>
		<div className="flex flex-wrap gap-3">
			<Demo label="3 people" rows={3} />
			<Demo label="250 people" rows={250} />
		</div>
	</main>
);

export default AlertDialogPage;
