import { useLayoutEffect, useRef, useState } from 'react';

// One `reset` listener for the whole page (not one per control): it walks the form's elements and calls the reset
// callback each hidden input registered. A list of 100 rows costs 100 map entries, no more listeners.
const resets = new WeakMap<Element, () => void>();
let listening = false;
const listen = () => {
	if (listening) {
		return;
	}
	listening = true;
	document.addEventListener('reset', (event) => {
		// A form that cancels its reset ("Discard changes?" > No) keeps what the user chose.
		if (event.target instanceof HTMLFormElement && !event.defaultPrevented) {
			for (const element of event.target.elements) {
				resets.get(element)?.();
			}
		}
	});
};

/**
 * What a checkbox or a switch needs from its native `<form>`, solved once for both: the state is always handed to
 * Base UI (`checked`), so a form `reset` can put the screen and the hidden input back to `defaultChecked` together
 * (the browser resets the input alone, after the event). A `<fieldset disabled>` needs nothing here: the controls
 * render a real `<button>`, which the browser disables itself.
 */
export const useNativeControl = ({
	checked,
	defaultChecked = false,
	onChange,
}: {
	checked: boolean | undefined;
	defaultChecked: boolean | undefined;
	onChange: ((checked: boolean) => void) | undefined;
}) => {
	const inputRef = useRef<HTMLInputElement>(null);
	const [own, setOwn] = useState(defaultChecked);
	const shown = checked ?? own;
	const controlled = checked !== undefined;
	const latest = useRef({ shown, controlled, defaultChecked });
	useLayoutEffect(() => {
		latest.current = { shown, controlled, defaultChecked };
	}, [shown, controlled, defaultChecked]);
	useLayoutEffect(() => {
		const input = inputRef.current;
		if (!input) {
			return;
		}
		listen();
		// The browser resets the input after the event: put it right once that is done.
		resets.set(input, () => {
			setTimeout(() => {
				const now = latest.current;
				const next = now.controlled ? now.shown : now.defaultChecked;
				input.checked = next;
				if (!now.controlled) {
					setOwn(next);
				}
			});
		});
		return () => {
			resets.delete(input);
		};
	}, []);
	return {
		inputRef,
		checked: shown,
		onCheckedChange: (next: boolean) => {
			if (!controlled) {
				setOwn(next);
			}
			onChange?.(next);
		},
	};
};
