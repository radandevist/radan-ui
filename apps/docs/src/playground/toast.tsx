import { Button } from '@radandevist/radan-ui/button';
import { toast, type ToastData, Toaster } from '@radandevist/radan-ui/toast';
import { useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';

import { bool, definePlayground, oneOf, text, type Values } from './kit';

const types = ['default', 'success', 'error', 'warning', 'info', 'loading'] as const;
const labels = {
	default: 'Notification',
	success: 'Done',
	error: 'Error',
	warning: 'Warning',
	info: 'Information',
	loading: 'In progress',
};
const titles = {
	default: 'Notification received',
	success: 'Order saved',
	error: 'Saving failed',
	warning: 'Connection is slow',
	info: 'Order moved',
	loading: 'Saving your changes',
};

/** A string literal for the printed code. */
const q = (t: string) => `'${t.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;

/** The theme of the docs page, so the toast matches it (the Toaster never reads the OS's). */
const subscribe = (notify: () => void) => {
	const watch = new MutationObserver(notify);
	watch.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
	return () => watch.disconnect();
};
const useDark = () =>
	useSyncExternalStore(
		subscribe,
		() => document.documentElement.classList.contains('dark'),
		() => false,
	);

const show = (v: Values) => {
	const type = oneOf(types, v.type);
	const options: ToastData = {};
	if (v['toast.description']) {
		options.description = String(v['toast.description']);
	}
	if (v['toast.action'] === true) {
		options.action = { label: 'Undo', onClick: () => {} };
	}
	if (type === 'default') {
		toast(titles.default, options);
	} else {
		toast[type](titles[type], options);
	}
};

// In the body, not in the example box: the sticky box would keep the stack under the page's bottom bar.
const noop = () => () => {};
const useBody = () =>
	useSyncExternalStore(
		noop,
		() => document.body,
		() => null,
	);

const Example = ({ v }: { v: Values }) => {
	const dark = useDark();
	const host = useBody();
	return (
		<>
			{host &&
				createPortal(
					<Toaster
						labels={labels}
						containerAriaLabel="Notifications"
						now={String(v['Toaster.now'])}
						theme={dark ? 'dark' : 'light'}
					/>,
					host,
				)}
			<Button onPress={() => show(v)}>Show a toast</Button>
		</>
	);
};

export default definePlayground({
	picker: { key: '$type', label: 'Type of toast', start: 'success', values: [...types] },
	controls: {
		'Toaster.now': text('now'),
		'toast.description': text('Saved at 10:42'),
		'toast.action': bool(),
	},
	view: (v) => <Example v={{ ...v, type: String(v.$type) }} />,
	code: (v) => {
		const type = oneOf(types, v.$type);
		const call = type === 'default' ? 'toast' : `toast.${type}`;
		const fields = [
			...(v['toast.description'] ? [`  description: ${q(String(v['toast.description']))},`] : []),
			...(v['toast.action'] ? ["  action: { label: 'Undo', onClick: undo },"] : []),
		];
		return [
			"import { toast, Toaster } from '@radandevist/radan-ui/toast';",
			'',
			'const labels = {',
			...types.map((t) => `  ${t}: '${labels[t]}',`),
			'};',
			'',
			'// Once, near the root of the app. `theme` is "light" or "dark", as your app shows it.',
			`<Toaster labels={labels} containerAriaLabel="Notifications" theme={theme}${v['Toaster.now'] ? ` now=${/["<>{}]/.test(String(v['Toaster.now'])) ? `{${q(String(v['Toaster.now']))}}` : `"${v['Toaster.now']}"`}` : ''} />`,
			'',
			'// Anywhere: an event handler, a mutation callback.',
			fields.length ? `${call}('${titles[type]}', {\n${fields.join('\n')}\n});` : `${call}('${titles[type]}');`,
		].join('\n');
	},
});
