import { Children, isValidElement, type ReactNode } from 'react';

/** The label's direct children sorted by part type: icons, the text, marks, hints. */
export const labelSlots = (children: ReactNode, types: { icon: unknown; mark: unknown; hint: unknown }) => {
	const slots: Record<'icon' | 'text' | 'mark' | 'hint', ReactNode[]> = { icon: [], text: [], mark: [], hint: [] };
	for (const child of Children.toArray(children)) {
		const type = isValidElement(child) ? child.type : undefined;
		if (type !== undefined && type === types.icon) {
			slots.icon.push(child);
		} else if (type !== undefined && type === types.mark) {
			slots.mark.push(child);
		} else if (type !== undefined && type === types.hint) {
			slots.hint.push(child);
		} else {
			slots.text.push(child);
		}
	}
	return slots;
};
