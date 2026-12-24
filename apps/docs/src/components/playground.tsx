import captureList from '@/generated/captures.json';
import webOnly from '@/generated/web-only.json';
import { componentName } from '@/lib/catalogue';
import { attrsFor, type Option, optionsOf, shownOn, split, typeOf } from '@/lib/options';
import { usePlatform } from '@/lib/platform';
import { settle } from '@/lib/spot';
import { playgrounds } from '@/playground';
import {
	type Control,
	controlOf,
	type Playground as Config,
	starts,
	tidy,
	type Value,
	type Values,
} from '@/playground/kit';
import { Button } from '@radandevist/radan-ui/button';
import { Input } from '@radandevist/radan-ui/input';
import { Stepper } from '@radandevist/radan-ui/stepper';
import { type ReactNode, useEffect, useState } from 'react';

import { CodeBlock, InlineCode } from './code';
import { belowExample, H2 } from './heading';
import { Notice } from './notice';

const Switch = ({ on, set, label }: { on: boolean; set: (v: boolean) => void; label: string }) => (
	<button
		type="button"
		role="switch"
		aria-checked={on}
		aria-label={label}
		onClick={() => set(!on)}
		className="flex h-11 w-12 flex-none cursor-pointer items-center"
	>
		<span
			className={`flex h-7 w-12 items-center rounded-full p-0.5 transition-colors ${on ? 'bg-foreground' : 'bg-foreground/25'}`}
		>
			<span className={`size-6 rounded-full bg-background transition-transform ${on ? 'translate-x-5' : ''}`} />
		</span>
	</button>
);

const Field = ({ name, c, value, set }: { name: string; c: Control; value: Value; set: (v: Value) => void }) => {
	if (c.kind === 'bool') {
		return <Switch on={value === true} set={set} label={name} />;
	}
	if (c.kind === 'text') {
		return <Input id={`f-${name}`} value={String(value)} onValueChange={set} accessibilityLabel={name} />;
	}
	if (c.kind === 'num') {
		return (
			<Stepper
				value={Number(value)}
				onValueChange={(n) => !Number.isNaN(n) && n >= c.min && set(n)}
				min={c.min}
				max={c.max}
				step={1}
				className="w-44"
			>
				<Stepper.Frame className="w-44 min-w-0">
					<Stepper.Value accessibilityLabel={name} />
					<Stepper.Decrement accessibilityLabel={`Less ${name}`} />
					<Stepper.Increment accessibilityLabel={`More ${name}`} />
				</Stepper.Frame>
			</Stepper>
		);
	}
	return (
		<select
			aria-label={name}
			value={String(value)}
			onChange={(e) => set(e.target.value)}
			className="h-10 w-full cursor-pointer rounded-input border border-border bg-background px-3 text-[15px] max-md:h-11 max-md:text-base"
		>
			{c.values.map((x) => (
				<option key={x}>{x}</option>
			))}
		</select>
	);
};

/** The explanation of an option: `code` between backticks. */
const Text = ({ children }: { children: string }) => (
	<>{children.split('`').map((part, i) => (i % 2 ? <InlineCode key={i}>{part}</InlineCode> : part))}</>
);

/** One option: its text on the left, its control on the right. */
const Line = ({ o, c, children }: { o: Option; c?: Control; children?: ReactNode }) => (
	<div
		id={o.id}
		data-h={o.label}
		className={`grid ${belowExample} gap-x-8 gap-y-3 py-6 sm:grid-cols-[minmax(0,1fr)_176px]`}
	>
		<div className="min-w-0">
			<p className="flex flex-wrap items-baseline gap-x-2.5">
				<code className="font-mono text-[15px] font-medium break-words">{o.name}</code>
				{o.required && <span className="text-[13px] text-muted-foreground">required</span>}
			</p>
			<p className="mt-1 leading-7 text-foreground-secondary">
				<Text>{o.text}</Text>
			</p>
			<p className="mt-1 font-mono text-[13px] leading-6 break-words text-muted-foreground">
				{typeOf(o, c)}
				{o.default && <span className="font-sans">. Default: {o.default.replace(/'/g, '')}</span>}
			</p>
		</div>
		{children && (
			<div className="sm:flex sm:justify-end sm:pt-0.5">
				<div className={c?.kind === 'bool' ? '' : 'w-full max-sm:max-w-64'}>{children}</div>
			</div>
		)}
	</div>
);

const captures = new Set<string>(captureList);
const NativeNotice = ({ of }: { of: string }) =>
	captures.has(of) ? (
		<Notice level="note" title="You are playing with the web version">
			<p>The code is the same on native. This is how it looks on an Android phone:</p>
			<img
				src={`${import.meta.env.BASE_URL}captures/${of}.jpg`}
				alt={`The ${of} on an Android phone`}
				className="mt-3 h-auto w-40 rounded-xl"
			/>
		</Notice>
	) : (
		<Notice level="warning" title="This is not the native version yet">
			The example below runs the web version, and the phone capture is still to come. The code is the same on native.
		</Notice>
	);

const webOnlyReason = (of: string, config: Config) =>
	Object.entries<{ reason: string; issue?: string }>(webOnly).find(([k]) => k === of)?.[1] ??
	(config.noNative ? { reason: config.noNative } : undefined);

/** A component with no native version: native mode says it, with the reason, instead of options that do not exist. */
const WebOnlyNotice = ({ of, reason, issue }: { of: string; reason: string; issue?: string }) => (
	<>
		<H2 id="example">Example</H2>
		<Notice level="warning" title="This component is for the web only">
			<p>
				{componentName(of)} has no native version. {reason}.
			</p>
			{issue && (
				<p className="mt-2">
					<a href={issue} className="underline underline-offset-2">
						Follow the work on GitHub
					</a>
				</p>
			)}
		</Notice>
	</>
);

const Body = ({ of, config }: { of: string; config: Config }) => {
	const [raw, setV] = useState<Values>(() => starts(config));
	const v = config.normalize?.(raw) ?? raw;
	const native = usePlatform().platform === 'native';
	const reset = () => setV(starts(config));
	const only = webOnlyReason(of, config);
	const [box, setBox] = useState<HTMLDivElement | null>(null);
	// The rows scroll clear of the sticky box, whatever its height (`belowExample`).
	useEffect(() => {
		const el = box;
		if (!el) {
			return;
		}
		const root = document.documentElement.style;
		root.setProperty('--example-h', `${el.offsetHeight}px`);
		settle();
		const observer = new ResizeObserver(() => root.setProperty('--example-h', `${el.offsetHeight}px`));
		observer.observe(el);
		return () => {
			observer.disconnect();
			root.removeProperty('--example-h');
		};
	}, [box]);
	const { picker } = config;
	const idle = (key: string) => config.onlyWhen?.[key]?.(v) === false;
	// A control hidden on this screen cannot be reset from it.
	const changed = Object.entries(starts(config)).some(([k, x]) => !idle(k) && v[k] !== x);
	const all = optionsOf(of);
	const options = all.filter((o) => shownOn(o, config, native ? 'native' : 'web'));
	const { live, rest } = split(options, config.controls);
	if (native && only) {
		return <WebOnlyNotice of={of} {...only} />;
	}
	return (
		<>
			<H2 id="example">Example</H2>
			{native && <NativeNotice of={of} />}
			{/* Stays in view while the options scroll under it. */}
			<div ref={setBox} className="sticky top-14 z-10 -mx-1 mt-5 bg-popover-surface px-1 pt-3 pb-3">
				{picker && (
					<div className="mb-2 flex items-center gap-3">
						<span className="text-[15px] text-foreground-secondary">{picker.label}</span>
						<div className="w-56">
							<Field
								name={picker.label}
								c={{ kind: 'pick', start: picker.start, values: picker.values }}
								value={v[picker.key]!}
								set={(x) => setV((old) => ({ ...old, [picker.key]: x }))}
							/>
						</div>
					</div>
				)}
				<div className="relative flex min-h-36 items-center justify-center rounded-card border border-border bg-background p-6">
					{config.view(v)}
					{changed && (
						<Button variant="ghost" size="sm" className="absolute top-1.5 right-1.5" onPress={reset}>
							Reset
						</Button>
					)}
				</div>
			</div>
			<CodeBlock title={`${of}.tsx`}>{tidy(config.code(v, attrsFor(all, config.controls, v)))}</CodeBlock>
			<H2 id="options">Options</H2>
			<p className="mt-3 leading-7">Change a value: the example and its code follow.</p>
			<div className="mt-2 divide-y divide-border">
				{live.map((o) => (
					<Line key={o.key} o={o} c={controlOf(config, o.key)}>
						{config.controls[o.key] && idle(o.key) && (
							<span className="text-sm text-foreground-secondary">Not used by the screen picked above</span>
						)}
						{config.controls[o.key] && !idle(o.key) && (
							<Field
								name={o.key}
								c={config.controls[o.key]!}
								value={v[o.key]!}
								set={(x) => setV((old) => ({ ...old, [o.key]: x }))}
							/>
						)}
					</Line>
				))}
			</div>
			{rest.length > 0 && (
				<>
					<H2 id="more">More options</H2>
					<div className="mt-2 divide-y divide-border">
						{rest.map((o) => (
							<Line key={o.key} o={o} c={controlOf(config, o.key)} />
						))}
					</div>
				</>
			)}
		</>
	);
};

/** `<Playground of="button" />`: the example, its code and every option of a component page. */
export const Playground = ({ of }: { of: string }) => {
	const config = playgrounds[of];
	if (!config) {
		throw new Error(`No playground for "${of}": add src/playground/${of}.tsx`);
	}
	return <Body of={of} config={config} />;
};
