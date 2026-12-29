import { Children, cloneElement, Fragment, isValidElement, type ReactNode } from 'react';

/** The children, through fragments and arrays; each element's key carries its path, so keys stay unique across fragments. */
export const flattenChildren = (children: ReactNode, path = ''): ReactNode[] =>
	Children.toArray(children).flatMap((child) => {
		if (!isValidElement<{ children?: ReactNode }>(child)) {
			return [child];
		}
		const key = `${path}${String(child.key)}`;
		return child.type === Fragment ? flattenChildren(child.props.children, `${key}/`) : [cloneElement(child, { key })];
	});
