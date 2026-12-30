import { AddPanel, type AddPanelItem } from '@radandevist/radan-ui/add-panel';
import { Button } from '@radandevist/radan-ui/button';
import { useEffect, useRef, useState } from 'react';

// One panel on a made-up server: it searches, cuts to the first 100 and answers a save after a short wait.
export type Scenario = {
	id: string;
	label: string;
	/** How many exist on the server. */
	count: number;
	status?: 'ready' | 'loading' | 'error';
	/** The server refuses every 7th item of a save. */
	refuses?: boolean;
	limit?: number;
	/** Every third name is far longer than the room, the others are short. */
	long?: boolean;
	/** The made-up server answers a search after 0.7 s: the list is pending meanwhile. */
	slow?: boolean;
	/** Every state of a row (a warning, already there, unavailable with a short and a long reason), square logos. */
	states?: boolean;
};

const first =
	'Mia Hugo Camille Jean Lina Paul Sarah Noé Emma Louis Alice Tom Inès Marc Zoé Adam Léa Yanis Rose Victor'.split(' ');
const last = 'Dupont Martin Bernard Petit Robert Moreau Laurent Simon Michel Garcia Roux Fontaine'.split(' ');
const tints = ['#be123c', '#c2410c', '#0f766e', '#0369a1', '#6d28d9', '#a21caf', '#166534'];
const fold = (text: string) =>
	text
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase();
const path = (d: string) => (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={1.8}
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<path d={d} />
	</svg>
);
const head = 'M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0';
const icons = {
	add: path(`${head} M16 19h6 M19 16v6 M6 21v-2a4 4 0 0 1 4 -4h4`),
	remove: path(`${head} M6 21v-2a4 4 0 0 1 4 -4h4c.348 0 .686 .045 1.009 .128 M16 19h6`),
	present: path(`${head} M6 21v-2a4 4 0 0 1 4 -4h4 M15 19l2 2l4 -4`),
};

// The rows of the `states` scenario, in order: a plain one, a warning (long), a warning, already there, unavailable, unavailable (long).
const stateOf = (index: number, states: boolean): Partial<AddPanelItem> => {
	if (!states) {
		return { present: index === 3 || index === 8 };
	}
	const rows: Partial<AddPanelItem>[] = [
		{},
		{ warning: 'Billed above the 2 free accounts, on your own plan. Check it before you add it.' },
		{ warning: 'Its name is already used by another account.' },
		{ present: true },
		{ unavailable: 'This platform is not supported yet.' },
		{
			unavailable:
				'This account cannot be imported: the platform asked for a new authorisation, and it only works for the owner of the account.',
		},
	];
	return rows[index] ?? {};
};

const person = (index: number, long: boolean, twin = false, states = false): AddPanelItem => {
	const name = twin ? 'Amelie Lefebvre' : `${first[index % 20]} ${last[(index * 7 + Math.floor(index / 20)) % 12]}`;
	const full = long && !twin ? `${name} de la Rochefoucauld-Montmorency-Beauvau-Craon ${index}` : name;
	return {
		id: `p${index}`,
		name: full,
		detail: twin ? `am${index}@mail.mg` : `${fold(name).replace(' ', '.')}${index >= 60 ? index : ''}@example.com`,
		picture: (
			<span
				className="grid size-8 place-items-center text-[11px] font-bold text-white"
				style={{ background: tints[index % 7] }}
			>
				{name
					.split(' ')
					.map((word) => word[0])
					.join('')}
			</span>
		),
		...stateOf(index, states),
	};
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// The words of the demo. The library has none: `?lang=fr` shows the same panel in French (the captures of the pull request).
const en = {
	plural: (count: number) => `${count} ${count === 1 ? 'person' : 'people'}`,
	added: (count: number) => `${count} ${count === 1 ? 'person' : 'people'}`,
	title: 'Add members',
	description: 'Choose the people who receive the Editor role.',
	close: 'Close',
	search: 'Search a person',
	placeholder: 'Search by name or e-mail…',
	clear: 'Clear',
	warning: 'Warning',
	refused: (added: number, refused: number) => `${added} added, ${refused} refused. They stay chosen.`,
	remove: (name: string) => `Remove ${name}`,
	show: 'Show my choices',
	removeAll: 'Remove all',
	itemLabel: (name: string, present: boolean) => (present ? `${name}, already has this role` : name),
	caption: (shown: number, total: number) =>
		total > shown ? `First ${shown} people out of ${total}` : `${total} people`,
	found: (found: number) => `${found} ${found === 1 ? 'person' : 'people'} found`,
	mine: 'My choices',
	chooseAll: 'Choose all',
	back: 'Back to the list',
	more: (rest: number) => `Search a name to find the other ${rest}.`,
	loading: 'Loading people',
	emptyTitle: 'Nobody to add',
	empty: 'Everyone already has this role.',
	noneTitle: 'No person found',
	none: 'Check the name or the e-mail address.',
	clearSearch: 'Clear the search',
	retry: 'Try again',
	failedTitle: 'The search failed',
	failed: 'Check the connection and try again.',
	cancel: 'Cancel',
	add: 'Add',
	confirmTitle: (count: number) => `Give the Editor role to ${count} ${count === 1 ? 'person' : 'people'}?`,
	confirmText: (count: number) =>
		count > 1
			? 'They will have the rights of this role at once.'
			: 'This person will have the rights of this role at once.',
	confirmBack: 'Back',
	saveFailed: (added: number) =>
		added === 0 ? 'Nothing could be saved. Try again.' : `${added} were added, the others could not be. Try again.`,
	leaveTitle: 'Leave without adding?',
	leaveText: (count: number) => `${count} ${count === 1 ? 'person' : 'people'} will not be added.`,
	stay: 'Stay',
	leave: 'Leave',
	reason: 'Already invited to another organisation and cannot hold more than one role at a time',
	batches: 'Batches sent',
};
const fr: typeof en = {
	plural: (count) => `${count} personne${count > 1 ? 's' : ''}`,
	added: (count) => `${count} personne${count > 1 ? 's' : ''}`,
	title: 'Ajouter des membres',
	description: 'Choisis les personnes qui reçoivent le rôle Éditeur.',
	close: 'Fermer',
	search: 'Rechercher une personne',
	placeholder: 'Rechercher par nom ou e-mail…',
	clear: 'Effacer',
	warning: 'Attention',
	refused: (added, refused) =>
		`${added} personne${added > 1 ? 's' : ''} ajoutée${added > 1 ? 's' : ''}, ${refused} refusée${refused > 1 ? 's' : ''}. Elles restent choisies.`,
	remove: (name) => `Retirer ${name}`,
	show: 'Voir mes choix',
	removeAll: 'Tout enlever',
	itemLabel: (name, present) => (present ? `${name}, a déjà ce rôle` : name),
	caption: (shown, total) => (total > shown ? `${shown} premières personnes sur ${total}` : `${total} personnes`),
	found: (found) => `${found} personne${found > 1 ? 's' : ''} trouvée${found > 1 ? 's' : ''}`,
	mine: 'Mes choix',
	chooseAll: 'Tout choisir',
	back: 'Revenir à la liste',
	more: (rest) => `Cherche un nom pour trouver les ${rest} autres.`,
	loading: 'Chargement des personnes',
	emptyTitle: 'Personne à ajouter',
	empty: 'Tout le monde a déjà ce rôle.',
	noneTitle: 'Aucune personne trouvée',
	none: "Vérifie le nom ou l'adresse e-mail.",
	clearSearch: 'Effacer la recherche',
	retry: 'Réessayer',
	failedTitle: 'La recherche a échoué',
	failed: 'Vérifie la connexion et réessaie.',
	cancel: 'Annuler',
	add: 'Ajouter',
	confirmTitle: (count) => `Donner le rôle Éditeur à ${count} personne${count > 1 ? 's' : ''} ?`,
	confirmText: (count) =>
		count > 1
			? 'Elles auront tout de suite les droits de ce rôle.'
			: 'Cette personne aura tout de suite les droits de ce rôle.',
	confirmBack: 'Revenir',
	saveFailed: (added) =>
		added === 0
			? "Rien n'a pu être enregistré. Réessaie."
			: `${added} personne${added > 1 ? 's ont été ajoutées' : ' a été ajoutée'}, les autres n'ont pas pu l'être. Réessaie.`,
	leaveTitle: 'Quitter sans ajouter ?',
	leaveText: (count) => `${count} personne${count > 1 ? 's ne seront pas ajoutées' : ' ne sera pas ajoutée'}.`,
	stay: 'Rester',
	leave: 'Quitter',
	reason: 'Déjà invitée dans une autre organisation et ne peut pas avoir plus d’un rôle à la fois',
	batches: 'Lots envoyés',
};
const words = new URLSearchParams(location.search).get('lang') === 'fr' ? fr : en;

/** The panel's parts, with the words of the demo. */
const Words = () => (
	<AddPanel.Content>
		<AddPanel.Header closeLabel={words.close}>
			<AddPanel.Title>{words.title}</AddPanel.Title>
			<AddPanel.Description>{words.description}</AddPanel.Description>
		</AddPanel.Header>
		<AddPanel.Search label={words.search} placeholder={words.placeholder} clearLabel={words.clear} />
		<AddPanel.Refused label={words.warning} message={words.refused} />
		<AddPanel.Chosen
			removeLabel={(item) => words.remove(item.name)}
			showLabel={words.show}
			clearLabel={words.removeAll}
			announce={(count) => (count === 0 ? '' : `${words.plural(count)}`)}
		/>
		<AddPanel.List
			icons={icons}
			itemLabel={(item) => words.itemLabel(item.name, item.present === true)}
			caption={words.caption}
			resultsCaption={words.found}
			choicesCaption={words.mine}
			chooseAllLabel={words.chooseAll}
			backLabel={words.back}
			moreHint={words.more}
			loadingLabel={words.loading}
		>
			<AddPanel.List.Empty>
				<strong className="text-base text-foreground">{words.emptyTitle}</strong>
				{words.empty}
			</AddPanel.List.Empty>
			<AddPanel.List.NoResult>
				<strong className="text-base text-foreground">{words.noneTitle}</strong>
				{words.none}
				<AddPanel.List.ClearSearch>{words.clearSearch}</AddPanel.List.ClearSearch>
			</AddPanel.List.NoResult>
			<AddPanel.List.Failed>
				<strong className="text-base text-foreground">{words.failedTitle}</strong>
				{words.failed}
				<AddPanel.List.Retry>{words.retry}</AddPanel.List.Retry>
			</AddPanel.List.Failed>
		</AddPanel.List>
		<AddPanel.Footer
			cancelLabel={words.cancel}
			addLabel={(count) => (count === 0 ? words.add : `${words.add} ${words.plural(count)}`)}
		/>
		<AddPanel.Confirm
			title={words.confirmTitle}
			description={words.confirmText}
			backLabel={words.confirmBack}
			confirmLabel={(count) => `${words.add} ${words.plural(count)}`}
			failedMessage={words.saveFailed}
			leaveTitle={words.leaveTitle}
			leaveDescription={words.leaveText}
			stayLabel={words.stay}
			leaveLabel={words.leave}
		/>
	</AddPanel.Content>
);

const stopWhen = (signal: AbortSignal) =>
	new Promise<never>((_, reject) => signal.addEventListener('abort', () => reject(new Error('aborted'))));

/** The made-up server: it waits a little, searches by name and e-mail, and cuts to the first 100. */
export const Demo = ({ scenario }: { scenario: Scenario }) => {
	const [open, setOpen] = useState(false);
	const [batches, setBatches] = useState<number[]>([]);
	// A router that blocks the browser's Back while there are choices (the « three » demo): the panel asks its own question.
	const [chosen, setChosen] = useState(0);
	const [request, setRequest] = useState(false);
	const blocking = scenario.id === 'three';
	const letGo = useRef(false);
	const held = useRef(false);
	const chosenNow = useRef(0);
	useEffect(() => {
		chosenNow.current = chosen;
	}, [chosen]);
	useEffect(() => {
		if (!blocking || !open) {
			return;
		}
		letGo.current = false;
		history.pushState({ addPanel: true }, '');
		const onPop = () => {
			if (letGo.current) {
				return;
			}
			held.current = chosenNow.current > 0;
			if (held.current) {
				history.pushState({ addPanel: true }, '');
			}
			setRequest(true);
		};
		addEventListener('popstate', onPop);
		return () => removeEventListener('popstate', onPop);
	}, [blocking, open]);
	// What the server holds. The people who were added are kept here, so the next search says they are there.
	const added = useRef<Set<string>>(new Set());
	const search = async (query: string, { signal }: { signal: AbortSignal }) => {
		if (scenario.status === 'loading') {
			return stopWhen(signal);
		}
		await Promise.race([wait(scenario.slow && query !== '' ? 700 : 150), stopWhen(signal)]);
		if (scenario.status === 'error') {
			throw new Error('The server did not answer');
		}
		const key = fold(query.trim());
		// Built at each answer, pictures included: the usual way to write it.
		const matches = Array.from({ length: scenario.count }, (_, index) =>
			person(
				index,
				scenario.long === true && index % 3 === 2,
				scenario.long === true && index >= 5 && index <= 7,
				scenario.states === true,
			),
		).filter((item) => !key || fold(`${item.name} ${item.detail}`).includes(key));
		return {
			items: matches.slice(0, 100).map((item) => (added.current.has(item.id) ? { ...item, present: true } : item)),
			total: matches.length,
		};
	};
	return (
		<div data-demo={scenario.id}>
			<Button variant="outline" onPress={() => setOpen(true)}>
				{scenario.label}
			</Button>
			{batches.length > 0 && (
				<p className="mt-1 text-xs text-muted-foreground">
					{words.batches}: {batches.join(' + ')}
				</p>
			)}
			<AddPanel
				open={open}
				onOpenChange={setOpen}
				search={search}
				pictureFrame={scenario.states === true ? 'square' : 'circle'}
				onChoicesChange={setChosen}
				leaveRequest={
					request
						? {
								onLeave: () => {
									letGo.current = true;
									setRequest(false);
									setOpen(false);
									if (held.current) {
										history.back();
									}
								},
								onStay: () => setRequest(false),
							}
						: undefined
				}
				limit={scenario.limit}
				onSave={async (batch) => {
					await wait(700);
					setBatches((so) => [...so, batch.length]);
					const refused = scenario.refuses ? batch.filter((_, index) => index % 7 === 3) : [];
					const refusedIds = new Set(refused.map((item) => item.id));
					for (const item of batch) {
						if (!refusedIds.has(item.id)) {
							added.current.add(item.id);
						}
					}
					return {
						refused: refused.map((item) => ({ id: item.id, reason: words.reason })),
					};
				}}
			>
				<Words />
			</AddPanel>
		</div>
	);
};
