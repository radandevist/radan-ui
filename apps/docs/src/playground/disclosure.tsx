import { Icon } from '@/components/icon';
import { Disclosure } from '@radandevist/radan-ui/disclosure';

import { bool, definePlayground, oneOf, pick } from './kit';

const tones = ['muted', 'warning'] as const;
const photo = 'M4 7h3l2-3h6l2 3h3v13H4zM12 10a3.5 3.5 0 1 0 0 7a3.5 3.5 0 0 0 0-7';
const alert = 'M12 4l9 16H3zM12 10v4M12 17h.01';

export default definePlayground({
	controls: {
		defaultOpen: bool(true),
		'Disclosure.Icon': bool(true),
		'Disclosure.Meta': bool(true),
		'Disclosure.Meta.tone': pick('muted', ...tones),
	},
	onlyWhen: { 'Disclosure.Meta.tone': (v) => v['Disclosure.Meta'] === true },
	view: (v) => {
		const warning = v['Disclosure.Meta.tone'] === 'warning';
		return (
			<div className="w-full max-w-sm">
				{/* A new key remounts the fold, so « defaultOpen » shows. */}
				<Disclosure.Group key={String(v.defaultOpen)}>
					<Disclosure defaultOpen={v.defaultOpen === true}>
						<Disclosure.Trigger>
							{v['Disclosure.Icon'] === true && (
								<Disclosure.Icon>
									<Icon d={photo} className="size-full" />
								</Disclosure.Icon>
							)}
							<Disclosure.Label>Photos</Disclosure.Label>
							{v['Disclosure.Meta'] === true && (
								<Disclosure.Meta tone={oneOf(tones, v['Disclosure.Meta.tone'])}>
									{warning && (
										<Disclosure.Meta.Icon label="Warning:">
											<Icon d={alert} className="size-full" />
										</Disclosure.Meta.Icon>
									)}
									{warning ? '2 to check' : '4 / 20'}
								</Disclosure.Meta>
							)}
						</Disclosure.Trigger>
						<Disclosure.Content>
							<p className="px-4 pb-3 text-[15px] text-foreground-secondary">Front, back and the label of the box.</p>
						</Disclosure.Content>
					</Disclosure>
				</Disclosure.Group>
			</div>
		);
	},
	code: (v, attrs) => {
		const warning = v['Disclosure.Meta.tone'] === 'warning';
		return [
			"import { Disclosure } from '@radandevist/radan-ui/disclosure';",
			'',
			'<Disclosure.Group>',
			`  <Disclosure${attrs(['defaultOpen'])}>`,
			'    <Disclosure.Trigger>',
			...(v['Disclosure.Icon'] ? ['      <Disclosure.Icon><PhotoIcon /></Disclosure.Icon>'] : []),
			'      <Disclosure.Label>Photos</Disclosure.Label>',
			...(v['Disclosure.Meta']
				? [
						`      <Disclosure.Meta${attrs(['Disclosure.Meta.tone'])}>`,
						...(warning ? ['        <Disclosure.Meta.Icon label="Warning:"><AlertIcon /></Disclosure.Meta.Icon>'] : []),
						`        ${warning ? '2 to check' : '4 / 20'}`,
						'      </Disclosure.Meta>',
					]
				: []),
			'    </Disclosure.Trigger>',
			'    <Disclosure.Content>',
			'      <p>Front, back and the label of the box.</p>',
			'    </Disclosure.Content>',
			'  </Disclosure>',
			'</Disclosure.Group>',
		].join('\n');
	},
});
