import { AlertDialog } from '../alert-dialog/alert-dialog.web';
import { Button } from '../button/button.web';
import { Callout } from '../callout/callout.web';
import { useData, useStore } from './add-panel.context';
import type { AddPanelConfirmProps, AddPanelFooterProps, AddPanelRefusedProps } from './add-panel.contract';
import { useSelect } from './add-panel.store';
import { addPanelDetail, addPanelFooter, addPanelName, addPanelPicture, addPanelX } from './add-panel.variants';

const rowClass = 'flex items-center gap-3';

/** Cancel and « Add 3 people »: nothing is saved before the confirmation that this one opens. */
export const AddPanelFooter = ({ cancelLabel, addLabel }: AddPanelFooterProps) => {
	const store = useStore();
	const { close } = useData();
	const count = useSelect(store, (state) => state.choices.size);
	return (
		<div className={addPanelFooter}>
			<Button variant="outline" className="h-11 md:h-9" onPress={close}>
				{cancelLabel}
			</Button>
			<Button className="h-11 md:h-9" disabled={count === 0} onPress={store.ask}>
				{addLabel(count)}
			</Button>
		</div>
	);
};

/** The note after a partly refused save. The refused ones stay chosen, each with its reason on its row. */
export const AddPanelRefused = ({ label, message }: AddPanelRefusedProps) => {
	const result = useSelect(useStore(), (state) => state.result);
	if (result === null) {
		return null;
	}
	return (
		<div className={`shrink-0 pb-3 ${addPanelX}`}>
			<Callout tone="warning">
				<Callout.Icon label={label}>
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth={2}
						strokeLinecap="round"
						strokeLinejoin="round"
					>
						<path d="M12 9v4M12 17h.01M10.3 3.9L2.4 17.5A2 2 0 004.1 20.5h15.8a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z" />
					</svg>
				</Callout.Icon>
				<Callout.Text>{message(result.added, result.refused)}</Callout.Text>
			</Callout>
		</div>
	);
};

/**
 * The confirmation: an alert dialog over the panel that names what will be added. It keeps its size (the number in its
 * title and on its button, the list scrolls inside, the two buttons stay in sight). Saving: the button shows progress,
 * nothing closes.
 */
export const AddPanelConfirm = ({
	title,
	description,
	backLabel,
	confirmLabel,
	failedMessage,
}: AddPanelConfirmProps) => {
	const store = useStore();
	const { confirm } = useData();
	const phase = useSelect(store, (state) => state.phase);
	const choices = useSelect(store, (state) => state.choices);
	const failed = useSelect(store, (state) => state.failed);
	const count = choices.size;
	const saving = phase === 'saving';
	return (
		<AlertDialog open={phase !== 'choosing'} onOpenChange={(open) => open || store.back()}>
			<AlertDialog.Content>
				<AlertDialog.Title>{title(count)}</AlertDialog.Title>
				<AlertDialog.Description>{description(count)}</AlertDialog.Description>
				<AlertDialog.Body className={count > 4 ? undefined : 'border-transparent'}>
					<ul className="grid gap-2.5">
						{[...choices.values()].map((item) => (
							<li key={item.id} className={rowClass}>
								{item.picture !== undefined && (
									<span aria-hidden className={addPanelPicture}>
										{item.picture}
									</span>
								)}
								<span className="min-w-0 flex-1">
									<span className={addPanelName}>{item.name}</span>
									{item.detail !== undefined && <span className={addPanelDetail}>{item.detail}</span>}
								</span>
							</li>
						))}
					</ul>
				</AlertDialog.Body>
				{failed && (
					<p role="alert" className="mt-3 shrink-0 text-sm text-destructive">
						{failedMessage}
					</p>
				)}
				<AlertDialog.Actions>
					<Button variant="outline" className="h-11 md:h-9" disabled={saving} onPress={store.back}>
						{backLabel}
					</Button>
					<Button className="h-11 md:h-9" loading={saving} onPress={confirm}>
						{confirmLabel(count)}
					</Button>
				</AlertDialog.Actions>
			</AlertDialog.Content>
		</AlertDialog>
	);
};
