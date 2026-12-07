import { createContext, type ReactNode, use } from 'react';

import { cn } from '../../lib/cn';
import type { ToastActionProps, ToastPartProps, ToastProps, ToastType } from './toast.contract';
import {
	toastAction,
	toastContent,
	toastDescription,
	toastIconVariants,
	toastLabel,
	toastRoot,
	toastTime,
	toastTitle,
} from './toast.variants';

const Svg = ({ children, className }: { children: ReactNode; className?: string }) => (
	<svg
		aria-hidden
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={2}
		strokeLinecap="round"
		strokeLinejoin="round"
		className={cn('size-5', className)}
	>
		{children}
	</svg>
);

const glyphs: Record<Exclude<ToastType, 'default'>, ReactNode> = {
	success: (
		<Svg>
			<path d="M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0" />
			<path d="M9 12l2 2l4 -4" />
		</Svg>
	),
	info: (
		<Svg>
			<path d="M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0" />
			<path d="M12 9h.01" />
			<path d="M11 12h1v4h1" />
		</Svg>
	),
	warning: (
		<Svg>
			<path d="M12 9v4" />
			<path d="M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636 -2.87l-8.106 -13.536a1.914 1.914 0 0 0 -3.274 0z" />
			<path d="M12 16h.01" />
		</Svg>
	),
	error: (
		<Svg>
			<path d="M12.802 2.165l5.575 2.389c.48 .206 .863 .589 1.07 1.07l2.388 5.574c.22 .512 .22 1.092 0 1.604l-2.389 5.575c-.206 .48 -.589 .863 -1.07 1.07l-5.574 2.388c-.512 .22 -1.092 .22 -1.604 0l-5.575 -2.389a2.036 2.036 0 0 1 -1.07 -1.07l-2.388 -5.574a2.036 2.036 0 0 1 0 -1.604l2.389 -5.575c.206 -.48 .589 -.863 1.07 -1.07l5.574 -2.388a2.036 2.036 0 0 1 1.604 0z" />
			<path d="M12 8v4" />
			<path d="M12 16h.01" />
		</Svg>
	),
	loading: (
		<Svg className="animate-spin motion-reduce:animate-none">
			<path d="M21 12a9 9 0 1 1-6.2-8.56" />
		</Svg>
	),
};

/** The 40 px icon tile of a type, its glyph tinted at 15 %: what sonner's `icons` and `Toast.Icon` both render. */
export const ToastTile = ({
	type,
	children,
	className,
}: {
	type: ToastType;
	children?: ReactNode;
	className?: string;
}) => (
	<span data-toast-icon className={cn(toastIconVariants({ type }), 'bg-current/15', className)}>
		{children ?? (type === 'default' ? null : glyphs[type])}
	</span>
);

const TypeContext = createContext<ToastType>('default');

export const ToastRoot = ({ type = 'default', className, children }: ToastProps) => (
	<TypeContext value={type}>
		<div
			data-toast
			data-type={type === 'default' ? undefined : type}
			role={type === 'error' || type === 'warning' ? 'alert' : 'status'}
			className={cn(toastRoot, className)}
		>
			{children}
		</div>
	</TypeContext>
);

/** The tile; without children it shows the glyph of the toast's `type`, with children your own icon. */
export const ToastIcon = ({ className, children }: ToastPartProps) => (
	<ToastTile type={use(TypeContext)} className={className}>
		{children}
	</ToastTile>
);
export const ToastContent = ({ className, children }: ToastPartProps) => (
	<div data-toast-content className={cn(toastContent, className)}>
		{children}
	</div>
);
export const ToastLabel = ({ className, children }: ToastPartProps) => (
	<span className={cn(toastLabel, className)}>{children}</span>
);
export const ToastTitle = ({ className, children }: ToastPartProps) => (
	<div className={cn(toastTitle, className)}>{children}</div>
);
export const ToastDescription = ({ className, children }: ToastPartProps) => (
	<div className={cn(toastDescription, className)}>{children}</div>
);
export const ToastTime = ({ className, children }: ToastPartProps) => (
	<span className={cn(toastTime, className)}>{children}</span>
);
export const ToastAction = ({ className, ...rest }: ToastActionProps) => (
	<button
		type="button"
		data-toast-action
		{...rest}
		className={cn(
			toastAction,
			'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
			className,
		)}
	/>
);
