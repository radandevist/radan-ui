import { Button } from '@radandevist/radan-ui/button';
import { Sheet } from '@radandevist/radan-ui/sheet';
import { useState } from 'react';

// A catalog page: the sheet with a title, a description and scrolling content, and one named only by `title`.
const Rows = ({ count }: { count: number }) =>
	Array.from({ length: count }, (_, i) => (
		<p key={i} className="px-4 py-3 text-[15px]">
			Row {i + 1}
		</p>
	));

const Demo = ({
	label,
	title,
	described,
	rows,
	closable = false,
}: {
	label: string;
	title: string;
	described: boolean;
	rows: number;
	closable?: boolean;
}) => {
	const [open, setOpen] = useState(false);
	return (
		<Sheet open={open} onOpenChange={setOpen}>
			<Sheet.Trigger render={<Button variant="outline" />}>{label}</Sheet.Trigger>
			<Sheet.Content title={title} maxHeight="70vh">
				{/* The header: held on top while the rows scroll, one swipe zone (the ✕ keeps its click). */}
				<Sheet.Header>
					{closable ? (
						<div className="flex items-center justify-between pr-2">
							<Sheet.Title />
							<Sheet.Close label="Close" />
						</div>
					) : (
						<Sheet.Title />
					)}
					{described && <Sheet.Description>Swipe down, tap outside or press Escape to close.</Sheet.Description>}
				</Sheet.Header>
				<Rows count={rows} />
			</Sheet.Content>
		</Sheet>
	);
};

const SheetPage = () => (
	<main className="mx-auto flex max-w-3xl flex-col gap-4 p-6">
		<h2 className="text-sm font-semibold text-muted-foreground">Bottom sheet (every width)</h2>
		<div className="flex flex-wrap gap-3">
			<Demo label="Title + description" title="Filters" described rows={4} />
			<Demo label="With close button" title="Settings" described={false} rows={3} closable />
			<Demo label="Scrolling content" title="Long list" described={false} rows={30} />
		</div>
	</main>
);

export default SheetPage;
