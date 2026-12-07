import { toast, Toast, Toaster } from '@radandevist/radan-ui/toast';
import { useEffect } from 'react';

// A catalog page: real toasts, opened on mount and kept open (`duration: Infinity`, `expand`), one fixed id per toast so
// StrictMode's second effect cannot duplicate them. Nothing random: the screenshot must be stable.
const labels = {
	default: 'Notification',
	success: 'Done',
	error: 'Error',
	warning: 'Warning',
	info: 'Information',
	loading: 'In progress',
};
// SAFETY: Object.entries of a literal whose keys are exactly the ToastType union.
const tones = Object.entries(labels) as [keyof typeof labels, string][];
const keep = (id: string) => ({ id, duration: Infinity });

const ToastPage = () => {
	useEffect(() => {
		toast('Notification received', { ...keep('default'), description: 'A neutral message with a description.' });
		toast.loading('Saving your changes', keep('loading'));
		toast.info('Notification dismissed', { ...keep('info'), action: { label: 'Undo', onClick: () => {} } });
		toast.warning('Connection is slow', keep('warning'));
		toast.error('Saving failed', { ...keep('error'), description: 'The server did not answer.' });
		toast.success('Order saved', keep('success'));
	}, []);
	return (
		<main className="mx-auto max-w-3xl p-6">
			<h1 className="mb-6 text-xl font-semibold">Toast</h1>
			<Toaster labels={labels} containerAriaLabel="Notifications" now="now" expand visibleToasts={6} />
			<h2 className="mb-3 text-sm font-semibold text-muted-foreground">Toast (standalone, every tone)</h2>
			<div className="mb-8 flex flex-col gap-3">
				{tones.map(([type, label]) => (
					<Toast key={type} type={type}>
						{type !== 'default' && <Toast.Icon />}
						<Toast.Content>
							<Toast.Label>{label}</Toast.Label>
							<Toast.Title>Order saved</Toast.Title>
							<Toast.Description>A description under the title.</Toast.Description>
						</Toast.Content>
						<Toast.Time>now</Toast.Time>
						{type === 'info' && <Toast.Action>Undo</Toast.Action>}
					</Toast>
				))}
			</div>
			<h2 className="mb-3 text-sm font-semibold text-muted-foreground">Toast.Skeleton</h2>
			<div className="flex flex-col gap-3">
				<Toast.Skeleton />
				<Toast.Skeleton>
					<Toast.Icon.Skeleton />
					<Toast.Content.Skeleton>
						<Toast.Label.Skeleton />
						<Toast.Title.Skeleton />
						<Toast.Description.Skeleton />
					</Toast.Content.Skeleton>
					<Toast.Action.Skeleton />
				</Toast.Skeleton>
			</div>
		</main>
	);
};

export default ToastPage;
