import { Children, cloneElement, type ElementType, Fragment, isValidElement, type ReactNode } from 'react';

/** The children, through fragments and arrays (a fragment is transparent in the web `ul` too); keys stay unique by path. */
export const flatten = (children: ReactNode, path = ''): ReactNode[] =>
	Children.toArray(children).flatMap((child) => {
		if (!isValidElement<{ children?: ReactNode }>(child)) {
			return [child];
		}
		const key = `${path}${String(child.key)}`;
		return child.type === Fragment ? flatten(child.props.children, `${key}/`) : [cloneElement(child, { key })];
	});

/**
 * Takes the `Lead` and the `Action` out of a row's children, so they sit beside the row's button and never in it. `null`
 * for a row that has neither: it renders as it is.
 */
export const slotsOf = (children: ReactNode, Lead: ElementType, Action: ElementType) => {
	const parts = flatten(children);
	const isA = (part: ReactNode, type: ElementType) => isValidElement(part) && part.type === type;
	const lead = parts.filter((part) => isA(part, Lead));
	const action = parts.filter((part) => isA(part, Action));
	if (lead.length + action.length === 0) {
		return null;
	}
	return { lead, action, content: parts.filter((part) => !isA(part, Lead) && !isA(part, Action)) };
};
