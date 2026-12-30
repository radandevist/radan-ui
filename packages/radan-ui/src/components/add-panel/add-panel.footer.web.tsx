import { useRef } from 'react';

import { AlertDialog } from '../alert-dialog/alert-dialog.web';
import { Button } from '../button/button.web';
import { Callout } from '../callout/callout.web';
import { useData, useStore } from './add-panel.context';
import type { AddPanelConfirmProps, AddPanelFooterProps, AddPanelRefusedProps } from './add-panel.contract';
import { useSelect } from './add-panel.store';
import {
	addPanelDetail,
	addPanelFooter,
	addPanelName,
	addPanelNote,
	addPanelPicture,
	addPanelX,
} from './add-panel.variants';

const rowClass = 'flex items-center gap-2.5';
// 44 px on a touch screen, 36 px from md and with a mouse on a screen 480 px high or less (the footer must stay in sight there).
const compact = 'h-11 md:[@media(pointer:fine)]:h-9 [@media(max-height:480px)_and_(pointer:fine)]:h-9';

/** Cancel and « Add 3 people »: nothing is saved before the confirmation that this one opens. */
export const AddPanelFooter = ({ cancelLabel, addLabel }: AddPanelFooterProps) => {
	const store = useStore();
	const { close } = useData();
	const count = useSelect(store, (state) => state.choices.size);
	return (
		<div className={addPanelFooter}>
			<Button variant="outline" className={compact} onPress={close}>
				{cancelLabel}
			</Button>
			<Button data-slot="add-panel-add" className={compact} disabled={count === 0} onPress={store.ask}>
				{addLabel(count)}
			</Button>
		</div>
	);
};

/**
 * The note after a partly refused save. Its region is always there, so a screen reader announces the note when it comes.
 * The refused ones stay chosen, each with its reason on its row; the count follows them as they are taken back.
 */
export const AddPanelRefused = ({ label, message }: AddPanelRefusedProps) => {
	const store = useStore();
	const added = useSelect(store, (state) => state.result?.added);
	const refused = useSelect(store, (state) => state.refusals.size);
	return (
		<div role="status" data-slot="add-panel-refused" className="shrink-0">
			{added !== undefined && refused > 0 && (
				<div className={`pb-3 ${addPanelX}`}>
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
						<Callout.Text>{message(added, refused)}</Callout.Text>
					</Callout>
				</div>
			)}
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
	leaveTitle,
	leaveDescription,
	stayLabel,
	leaveLabel,
}: AddPanelConfirmProps) => {
	const store = useStore();
	const stayRef = useRef<HTMLButtonElement>(null);
	const { confirm, leave, stay, pictureFrame } = useData();
	const phase = useSelect(store, (state) => state.phase);
	const leaving = useSelect(store, (state) => state.leaving);
	const stored = useSelect(store, (state) => state.choices);
	const failed = useSelect(store, (state) => state.failed);
	const choices = [...stored.values()];
	const count = choices.length;
	const saving = phase === 'saving';
	return (
		<>
			<AlertDialog
				open={phase === 'confirming' || phase === 'saving'}
				onOpenChange={(open) => open || store.back()}
				onOpenChangeComplete={(open) => open || store.finishSave()}
			>
				<AlertDialog.Content>
					<AlertDialog.Title>{title(count)}</AlertDialog.Title>
					<AlertDialog.Description>{description(count)}</AlertDialog.Description>
					<AlertDialog.Body className={count > 4 ? undefined : 'border-transparent'}>
						<ul className="grid grid-cols-1 gap-2.5">
							{choices.map((item) => (
								<li key={item.id} className={rowClass}>
									{item.picture !== undefined && (
										<span aria-hidden className={addPanelPicture(pictureFrame)}>
											{item.picture}
										</span>
									)}
									<span className="min-w-0 flex-1">
										<span className={addPanelName}>{item.name}</span>
										{item.detail !== undefined && <span className={addPanelDetail}>{item.detail}</span>}
										{/* The last window before the act repeats what the row warned about. */}
										{item.warning !== undefined && <span className={addPanelNote('warning')}>{item.warning}</span>}
									</span>
								</li>
							))}
						</ul>
					</AlertDialog.Body>
					{failed && (
						<p role="alert" className="mt-3 shrink-0 text-sm text-destructive">
							{failedMessage(failed.added)}
						</p>
					)}
					<AlertDialog.Actions>
						<Button variant="outline" className={compact} disabled={saving} onPress={store.back}>
							{backLabel}
						</Button>
						<Button className={compact} loading={saving} onPress={confirm}>
							{confirmLabel(count)}
						</Button>
					</AlertDialog.Actions>
				</AlertDialog.Content>
			</AlertDialog>
			<AlertDialog open={leaving} onOpenChange={(open) => open || stay()}>
				<AlertDialog.Content initialFocus={stayRef}>
					<AlertDialog.Title>{leaveTitle}</AlertDialog.Title>
					<AlertDialog.Description>{leaveDescription(count)}</AlertDialog.Description>
					<AlertDialog.Actions>
						{/* The loss is not the visual default: « Stay » is the strong button, « Leave » the quiet one. */}
						<Button variant="outline" className={compact} onPress={leave}>
							{leaveLabel}
						</Button>
						<Button ref={stayRef} className={compact} onPress={stay}>
							{stayLabel}
						</Button>
					</AlertDialog.Actions>
				</AlertDialog.Content>
			</AlertDialog>
		</>
	);
};
